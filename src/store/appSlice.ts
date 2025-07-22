import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import * as firebaseService from "../services/firebaseService.ts";
import type {
  AppState,
  ShiftKey,
  CounterKey,
  ShiftData,
  CountryDefinition,
  ReviewerDefinition,
  LinkCategory,
  LinkItem,
  Theme,
} from "../types/types.ts";

type AppStatus = "idle" | "loading" | "succeeded" | "failed";

interface AppSliceState extends AppState {
  status: AppStatus;
  error: string | null;
  currentPage: "dashboard" | "reports" | "links";
}

const initialState: AppSliceState = {
  ...firebaseService.getDefaultAppState(),
  status: "idle",
  error: null,
  currentPage: "dashboard",
};

// --- Async Thunks ---

export const initializeAppState = createAsyncThunk(
  "app/initializeAppState",
  async (_, { rejectWithValue }) => {
    try {
      await firebaseService.initializeFirebase();
      const data = await firebaseService.loadInitialData();
      return data;
    } catch (error) {
      toast.error(
        "فشل تحميل البيانات الأولية. سيتم استخدام الإعدادات الافتراضية."
      );
      return rejectWithValue("فشل تحميل البيانات الأولية من Firebase.");
    }
  }
);

export const updateTheme = createAsyncThunk(
  "app/updateTheme",
  async (newTheme: Theme, { dispatch }) => {
    dispatch(appSlice.actions.setTheme(newTheme));
    await firebaseService.updateTheme(newTheme);
    return newTheme;
  }
);

export const updateDateFormat = createAsyncThunk(
  "app/updateDateFormat",
  async (newFormat: "gregorian" | "hijri", { dispatch }) => {
    dispatch(appSlice.actions.setDateFormat(newFormat));
    await firebaseService.updateDateFormat(newFormat);
    return newFormat;
  }
);

export const updateCurrentShift = createAsyncThunk(
  "app/updateCurrentShift",
  async (newShiftKey: ShiftKey, { dispatch }) => {
    dispatch(appSlice.actions.setCurrentShiftKey(newShiftKey));
    await firebaseService.updateCurrentShift(newShiftKey);
    return newShiftKey;
  }
);

export const updateCounter = createAsyncThunk(
  "app/updateCounter",
  async (
    {
      shiftKey,
      counterKey,
      operation,
      value,
    }: {
      shiftKey: ShiftKey;
      counterKey: CounterKey;
      operation: "increment" | "decrement" | "set";
      value?: number;
    },
    { getState, dispatch, rejectWithValue }
  ) => {
    const state = getState() as { app: AppSliceState };
    const currentShift = state.app.shifts[shiftKey];
    if (!currentShift) return rejectWithValue("المناوبة غير موجودة");

    const originalValue = currentShift[counterKey];
    let newValue: number;
    if (operation === "increment") newValue = originalValue + 1;
    else if (operation === "decrement")
      newValue = Math.max(0, originalValue - 1);
    else if (operation === "set" && typeof value === "number")
      newValue = Math.max(0, value);
    else return rejectWithValue("عملية غير صالحة");

    const optimisticUpdatePayload = { shiftKey, counterKey, value: newValue };
    dispatch(appSlice.actions.updateCounterOptimistic(optimisticUpdatePayload));

    try {
      const newTimestamp = await firebaseService.setCounterValue(
        shiftKey,
        counterKey,
        newValue
      );
      return { shiftKey, counterKey, value: newValue, timestamp: newTimestamp };
    } catch (error) {
      toast.error("فشل تحديث العداد. جارِ التراجع.");
      return rejectWithValue({ shiftKey, counterKey, value: originalValue });
    }
  }
);

export const addOrUpdateCountry = createAsyncThunk(
  "app/addOrUpdateCountry",
  async (
    {
      shiftKey,
      countryName,
      visitors,
    }: { shiftKey: ShiftKey; countryName: string; visitors: number },
    { getState, rejectWithValue }
  ) => {
    const state = getState() as { app: AppSliceState };
    const currentShift = state.app.shifts[shiftKey];
    const allCountries = state.app.allCountries;
    if (!currentShift) return rejectWithValue("المناوبة غير موجودة");
    const result = await firebaseService.addOrUpdateCountry(
      shiftKey,
      currentShift,
      countryName,
      visitors,
      allCountries
    );
    if (result) return { shiftKey, ...result };
    toast.error(`الدولة "${countryName}" غير موجودة.`);
    return rejectWithValue("الدولة غير موجودة");
  }
);

export const updateCountryVisitors = createAsyncThunk(
  "app/updateCountryVisitors",
  async (
    {
      shiftKey,
      countryIndex,
      operation,
      value,
    }: {
      shiftKey: ShiftKey;
      countryIndex: number;
      operation: "increment" | "decrement" | "set";
      value?: number;
    },
    { getState, dispatch, rejectWithValue }
  ) => {
    const state = getState() as { app: AppSliceState };
    const originalShift = state.app.shifts[shiftKey];
    if (!originalShift) return rejectWithValue("المناوبة غير موجودة");

    const newCountries = originalShift.countries.map((c) => ({ ...c }));
    const country = newCountries[countryIndex];
    if (!country) return rejectWithValue("فهرس الدولة خارج الحدود");

    if (operation === "increment") country.visitors++;
    else if (operation === "decrement")
      country.visitors = Math.max(0, country.visitors - 1);
    else if (operation === "set" && value !== undefined)
      country.visitors = Math.max(0, value);

    newCountries.sort((a, b) => a.name.localeCompare(b.name, "ar"));
    const updatedShift: ShiftData = {
      ...originalShift,
      countries: newCountries,
    };

    dispatch(appSlice.actions.setShiftData({ shiftKey, data: updatedShift }));

    try {
      const newTimestamp = await firebaseService.updateCountryVisitors(
        shiftKey,
        newCountries
      );
      return { shiftKey, updatedShift, timestamp: newTimestamp };
    } catch (error) {
      toast.error("فشل تحديث عدد الزوار. جارِ التراجع.");
      return rejectWithValue({ shiftKey, originalShift });
    }
  }
);

export const deleteCountry = createAsyncThunk(
  "app/deleteCountry",
  async (
    { shiftKey, countryIndex }: { shiftKey: ShiftKey; countryIndex: number },
    { getState, dispatch, rejectWithValue }
  ) => {
    const state = getState() as { app: AppSliceState };
    const originalShift = state.app.shifts[shiftKey];
    if (!originalShift) return rejectWithValue("المناوبة غير موجودة");

    const newCountries = [...originalShift.countries];
    const [deleted] = newCountries.splice(countryIndex, 1);
    if (!deleted) return rejectWithValue("لم يتم العثور على الدولة");
    const updatedShift: ShiftData = {
      ...originalShift,
      countries: newCountries,
    };

    dispatch(appSlice.actions.setShiftData({ shiftKey, data: updatedShift }));

    try {
      const newTimestamp = await firebaseService.deleteCountryFromShift(
        shiftKey,
        newCountries
      );
      toast.success(`تم حذف ${deleted.name} بنجاح.`);
      return { shiftKey, updatedShift, timestamp: newTimestamp };
    } catch (error) {
      toast.error("فشل حذف الدولة. جارِ التراجع.");
      return rejectWithValue({ shiftKey, originalShift });
    }
  }
);

export const saveCurrentShiftsToHistory = createAsyncThunk(
  "app/saveToHistory",
  async (_, { getState, rejectWithValue }) => {
    const state = getState() as { app: AppSliceState };
    const { shifts, sessionHistory, lastActivityTimestamp } = state.app;
    try {
      const updatedHistory = await firebaseService.saveAllShiftsToHistory(
        shifts,
        sessionHistory,
        lastActivityTimestamp
      );
      toast.success("تم حفظ الجلسة بنجاح.");
      return updatedHistory;
    } catch (error) {
      toast.error("فشل حفظ الجلسة.");
      return rejectWithValue("فشل حفظ الجلسة");
    }
  }
);

export const clearAllShifts = createAsyncThunk(
  "app/clearAllShifts",
  async (_, { rejectWithValue }) => {
    try {
      const { shifts, timestamp } = await firebaseService.clearAllShiftData();
      toast.success("تم مسح جميع بيانات المناوبات.");
      return { shifts, timestamp };
    } catch (error) {
      toast.error("فشل مسح المناوبات.");
      return rejectWithValue("فشل مسح المناوبات");
    }
  }
);

export const deleteShiftFromHistory = createAsyncThunk(
  "app/deleteShiftFromHistory",
  async (
    { dateKey, shiftKey }: { dateKey: string; shiftKey: ShiftKey },
    { getState, rejectWithValue }
  ) => {
    const state = getState() as { app: AppSliceState };
    try {
      const updatedHistory = await firebaseService.deleteShiftFromHistory(
        dateKey,
        shiftKey,
        state.app.sessionHistory
      );
      toast.success("تم حذف المناوبة من السجل.");
      return updatedHistory;
    } catch (error) {
      toast.error("فشل حذف المناوبة من السجل.");
      return rejectWithValue("فشل حذف مناوبة من السجل.");
    }
  }
);

export const deleteDayFromHistory = createAsyncThunk(
  "app/deleteDayFromHistory",
  async (dateKey: string, { getState, rejectWithValue }) => {
    const state = getState() as { app: AppSliceState };
    try {
      const updatedHistory = await firebaseService.deleteDayFromHistory(
        dateKey,
        state.app.sessionHistory
      );
      toast.success("تم حذف اليوم من السجل.");
      return updatedHistory;
    } catch (error) {
      toast.error("فشل حذف اليوم من السجل.");
      return rejectWithValue("فشل حذف يوم من السجل.");
    }
  }
);

export const deleteMultipleDaysFromHistory = createAsyncThunk(
  "app/deleteMultipleDays",
  async (dateKeys: string[], { getState, rejectWithValue }) => {
    const state = getState() as { app: AppSliceState };
    try {
      const updatedHistory =
        await firebaseService.deleteMultipleDaysFromHistory(
          dateKeys,
          state.app.sessionHistory
        );
      toast.success(`تم حذف ${dateKeys.length} يوم/أيام من السجل.`);
      return updatedHistory;
    } catch (error) {
      toast.error("فشل حذف الأيام من السجل.");
      return rejectWithValue("فشل حذف الأيام من السجل.");
    }
  }
);

export const addNewCountryDefinition = createAsyncThunk(
  "app/addNewCountry",
  async (
    { arabicName, englishName }: { arabicName: string; englishName: string },
    { getState, rejectWithValue }
  ) => {
    const state = getState() as { app: AppSliceState };
    const result = await firebaseService.addNewCountry(
      arabicName,
      englishName,
      state.app.allCountries
    );
    if (result.success && result.newCountry) {
      toast.success(`تمت إضافة الدولة ${result.newCountry.arabicName} بنجاح.`);
      return result.newCountry;
    }
    toast.error(result.error || "حدث خطأ غير متوقع.");
    return rejectWithValue(result.error);
  }
);

export const addNewReviewerDefinition = createAsyncThunk(
  "app/addNewReviewer",
  async (
    { arabicName, englishName }: { arabicName: string; englishName: string },
    { getState, rejectWithValue }
  ) => {
    const state = getState() as { app: AppSliceState };
    const result = await firebaseService.addNewReviewer(
      arabicName,
      englishName,
      state.app.allReviewers
    );
    if (result.success && result.newReviewer) {
      toast.success(
        `تمت إضافة المراجع ${result.newReviewer.arabicName} بنجاح.`
      );
      return result.newReviewer;
    }
    toast.error(result.error || "حدث خطأ غير متوقع.");
    return rejectWithValue(result.error);
  }
);

// --- Links Thunks ---

export const addLinkCategory = createAsyncThunk(
  "app/addLinkCategory",
  async (name: string, { getState, rejectWithValue }) => {
    if (!name.trim())
      return rejectWithValue("اسم التصنيف لا يمكن أن يكون فارغًا.");
    const state = getState() as { app: AppSliceState };
    const order = state.app.linkCategories.length;
    try {
      const newCategory = await firebaseService.addLinkCategory(name, order);
      toast.success(`تمت إضافة التصنيف "${name}".`);
      return newCategory;
    } catch (error) {
      toast.error("فشل إضافة التصنيف.");
      return rejectWithValue("فشل إضافة التصنيف.");
    }
  }
);

export const updateLinkCategory = createAsyncThunk(
  "app/updateLinkCategory",
  async ({ id, name }: { id: string; name: string }, { rejectWithValue }) => {
    if (!name.trim())
      return rejectWithValue("اسم التصنيف لا يمكن أن يكون فارغًا.");
    try {
      await firebaseService.updateLinkCategory(id, name);
      toast.success(`تم تحديث التصنيف إلى "${name}".`);
      return { id, name };
    } catch (error) {
      toast.error("فشل تحديث التصنيف.");
      return rejectWithValue("فشل تحديث التصنيف.");
    }
  }
);

export const deleteLinkCategory = createAsyncThunk(
  "app/deleteLinkCategory",
  async (id: string, { getState, rejectWithValue }) => {
    const state = getState() as { app: AppSliceState };
    if (state.app.links.some((link) => link.categoryId === id)) {
      toast.error("لا يمكن حذف تصنيف يحتوي على روابط.");
      return rejectWithValue("التصنيف ليس فارغًا.");
    }
    try {
      await firebaseService.deleteLinkCategory(id);
      toast.success("تم حذف التصنيف.");
      return id;
    } catch (error) {
      toast.error("فشل حذف التصنيف.");
      return rejectWithValue("فشل حذف التصنيف.");
    }
  }
);

export const updateLinkCategoryOrder = createAsyncThunk(
  "app/updateLinkCategoryOrder",
  async (orderedCategories: LinkCategory[], { rejectWithValue }) => {
    try {
      const updates = orderedCategories.map((cat, index) => ({
        id: cat.id,
        order: index,
      }));
      await firebaseService.updateLinkCategoryOrder(updates);
      return orderedCategories.map((cat, index) => ({ ...cat, order: index }));
    } catch (error) {
      toast.error("فشل تحديث ترتيب التصنيفات.");
      return rejectWithValue("فشل تحديث ترتيب التصنيفات.");
    }
  }
);

export const addOrUpdateLink = createAsyncThunk(
  "app/addOrUpdateLink",
  async (
    linkData: Omit<LinkItem, "id" | "imagePublicId"> & {
      id?: string;
      imageToUpload?: string;
      imagePublicId?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const savedLink = await firebaseService.addOrUpdateLink(linkData);
      toast.success(`تم حفظ الرابط "${savedLink.name}".`);
      return savedLink;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "فشل حفظ الرابط.";
      toast.error(`فشل الرفع: ${errorMessage}`);
      return rejectWithValue(errorMessage);
    }
  }
);

export const deleteLink = createAsyncThunk(
  "app/deleteLink",
  async (id: string, { rejectWithValue }) => {
    try {
      await firebaseService.deleteLink(id);
      toast.success("تم حذف الرابط.");
      return id;
    } catch (error) {
      toast.error("فشل حذف الرابط.");
      return rejectWithValue("فشل حذف الرابط.");
    }
  }
);

// --- Slice Definition ---

const appSlice = createSlice({
  name: "app",
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<Theme>) => {
      state.theme = action.payload;
    },
    setDateFormat: (state, action: PayloadAction<"gregorian" | "hijri">) => {
      state.dateFormat = action.payload;
    },
    setCurrentShiftKey: (state, action: PayloadAction<ShiftKey>) => {
      state.currentShiftKey = action.payload;
    },
    setShiftData: (
      state,
      action: PayloadAction<{ shiftKey: ShiftKey; data: ShiftData }>
    ) => {
      state.shifts[action.payload.shiftKey] = action.payload.data;
    },
    updateCounterOptimistic: (
      state,
      action: PayloadAction<{
        shiftKey: ShiftKey;
        counterKey: CounterKey;
        value: number;
      }>
    ) => {
      const { shiftKey, counterKey, value } = action.payload;
      state.shifts[shiftKey][counterKey] = value;
    },
    setCurrentPage: (
      state,
      action: PayloadAction<"dashboard" | "reports" | "links">
    ) => {
      state.currentPage = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(initializeAppState.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        initializeAppState.fulfilled,
        (state, action: PayloadAction<AppState>) => {
          state.status = "succeeded";
          Object.assign(state, action.payload);
        }
      )
      .addCase(initializeAppState.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
      })
      .addCase(updateCounter.fulfilled, (state, action) => {
        state.lastActivityTimestamp = action.payload.timestamp;
      })
      .addCase(updateCounter.rejected, (state, action) => {
        const payload = action.payload as {
          shiftKey: ShiftKey;
          counterKey: CounterKey;
          value: number;
        };
        if (payload) {
          state.shifts[payload.shiftKey][payload.counterKey] = payload.value; // Revert
        }
      })
      .addCase(updateCountryVisitors.fulfilled, (state, action) => {
        state.lastActivityTimestamp = action.payload.timestamp;
      })
      .addCase(updateCountryVisitors.rejected, (state, action) => {
        const payload = action.payload as {
          shiftKey: ShiftKey;
          originalShift: ShiftData;
        };
        if (payload) {
          state.shifts[payload.shiftKey] = payload.originalShift; // Revert
        }
      })
      .addCase(deleteCountry.fulfilled, (state, action) => {
        state.lastActivityTimestamp = action.payload.timestamp;
      })
      .addCase(deleteCountry.rejected, (state, action) => {
        const payload = action.payload as {
          shiftKey: ShiftKey;
          originalShift: ShiftData;
        };
        if (payload) {
          state.shifts[payload.shiftKey] = payload.originalShift; // Revert
        }
      })
      .addCase(addOrUpdateCountry.fulfilled, (state, action) => {
        if (action.payload) {
          state.shifts[action.payload.shiftKey] = action.payload.updatedShift;
          state.lastActivityTimestamp = action.payload.timestamp;
        }
      })
      .addCase(saveCurrentShiftsToHistory.fulfilled, (state, action) => {
        state.sessionHistory = action.payload;
      })
      .addCase(clearAllShifts.fulfilled, (state, action) => {
        state.shifts = action.payload.shifts;
        state.lastActivityTimestamp = action.payload.timestamp;
      })
      .addCase(deleteShiftFromHistory.fulfilled, (state, action) => {
        state.sessionHistory = action.payload;
      })
      .addCase(deleteDayFromHistory.fulfilled, (state, action) => {
        state.sessionHistory = action.payload;
      })
      .addCase(deleteMultipleDaysFromHistory.fulfilled, (state, action) => {
        state.sessionHistory = action.payload;
      })
      .addCase(
        addNewCountryDefinition.fulfilled,
        (state, action: PayloadAction<CountryDefinition>) => {
          state.allCountries.push(action.payload);
          state.allCountries.sort((a, b) =>
            a.arabicName.localeCompare(b.arabicName, "ar")
          );
        }
      )
      .addCase(
        addNewReviewerDefinition.fulfilled,
        (state, action: PayloadAction<ReviewerDefinition>) => {
          state.allReviewers.push(action.payload);
          state.allReviewers.sort((a, b) =>
            a.arabicName.localeCompare(b.arabicName, "ar")
          );
        }
      )
      // Link Reducers
      .addCase(
        addLinkCategory.fulfilled,
        (state, action: PayloadAction<LinkCategory>) => {
          state.linkCategories.push(action.payload);
          state.linkCategories.sort((a, b) => a.order - b.order);
        }
      )
      .addCase(
        updateLinkCategory.fulfilled,
        (state, action: PayloadAction<{ id: string; name: string }>) => {
          const index = state.linkCategories.findIndex(
            (c) => c.id === action.payload.id
          );
          if (index !== -1) {
            state.linkCategories[index].name = action.payload.name;
          }
        }
      )
      .addCase(
        updateLinkCategoryOrder.fulfilled,
        (state, action: PayloadAction<LinkCategory[]>) => {
          state.linkCategories = action.payload;
        }
      )
      .addCase(
        deleteLinkCategory.fulfilled,
        (state, action: PayloadAction<string>) => {
          state.linkCategories = state.linkCategories.filter(
            (c) => c.id !== action.payload
          );
        }
      )
      .addCase(
        addOrUpdateLink.fulfilled,
        (state, action: PayloadAction<LinkItem>) => {
          const index = state.links.findIndex(
            (l) => l.id === action.payload.id
          );
          if (index !== -1) {
            state.links[index] = action.payload;
          } else {
            state.links.push(action.payload);
          }
        }
      )
      .addCase(deleteLink.fulfilled, (state, action: PayloadAction<string>) => {
        state.links = state.links.filter((l) => l.id !== action.payload);
      });
  },
});

export const {
  setTheme,
  setDateFormat,
  setCurrentShiftKey,
  setShiftData,
  updateCounterOptimistic,
  setCurrentPage,
} = appSlice.actions;
export default appSlice.reducer;
