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

/**
 * @file appSlice.ts
 * @description This file defines the Redux slice for the main application state.
 * It includes the initial state, reducers for synchronous actions, and async thunks
 * for interacting with Firebase services. It uses an "optimistic update" pattern
 * for some actions to provide a faster user experience.
 */

// --- Types ---
type AppStatus = "idle" | "loading" | "succeeded" | "failed";

// The state for this slice, extending the core AppState with status and error info.
interface AppSliceState extends AppState {
  status: AppStatus;
  error: string | null;
  currentPage: "dashboard" | "reports" | "links";
  pendingDeletions: string[];
}

// The initial state of the application before any data is loaded.
const initialState: AppSliceState = {
  ...firebaseService.getDefaultAppState(),
  status: "idle",
  error: null,
  currentPage: "dashboard",
  pendingDeletions: [],
};

// --- Async Thunks ---
// Async thunks are used for asynchronous logic, like API calls.
// They dispatch pending/fulfilled/rejected actions automatically.

/**
 * Thunk to initialize the application. It initializes Firebase and loads all
 * necessary data from the database.
 */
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

/**
 * Thunk to update the application theme. It updates the state locally
 * and then persists the change to Firebase.
 */
export const updateTheme = createAsyncThunk(
  "app/updateTheme",
  async (newTheme: Theme, { dispatch }) => {
    // Optimistically update the UI immediately.
    dispatch(appSlice.actions.setTheme(newTheme));
    // Persist the change to the database.
    await firebaseService.updateTheme(newTheme);
    return newTheme;
  }
);

/**
 * Thunk to update the date format (Gregorian/Hijri).
 */
export const updateDateFormat = createAsyncThunk(
  "app/updateDateFormat",
  async (newFormat: "gregorian" | "hijri", { dispatch }) => {
    dispatch(appSlice.actions.setDateFormat(newFormat));
    await firebaseService.updateDateFormat(newFormat);
    return newFormat;
  }
);

/**
 * Thunk to update the currently active shift.
 */
export const updateCurrentShift = createAsyncThunk(
  "app/updateCurrentShift",
  async (newShiftKey: ShiftKey, { dispatch }) => {
    dispatch(appSlice.actions.setCurrentShiftKey(newShiftKey));
    await firebaseService.updateCurrentShift(newShiftKey);
    return newShiftKey;
  }
);

/**
 * Thunk to update a counter value. It performs an optimistic update on the UI
 * and then sends the change to Firebase. If the Firebase update fails, it reverts the change.
 */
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

    // Optimistic Update: Dispatch the change to the UI immediately.
    const optimisticUpdatePayload = { shiftKey, counterKey, value: newValue };
    dispatch(appSlice.actions.updateCounterOptimistic(optimisticUpdatePayload));

    try {
      // Perform the async database operation.
      const newTimestamp = await firebaseService.setCounterValue(
        shiftKey,
        counterKey,
        newValue
      );
      // On success, return the new timestamp to be stored in the state.
      return { shiftKey, counterKey, value: newValue, timestamp: newTimestamp };
    } catch (error) {
      toast.error("فشل تحديث العداد. جارِ التراجع.");
      // On failure, reject with the original value to revert the optimistic update.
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

    // Create a new array for immutability.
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

    // Optimistic update.
    dispatch(appSlice.actions.setShiftData({ shiftKey, data: updatedShift }));

    try {
      const newTimestamp = await firebaseService.updateCountryVisitors(
        shiftKey,
        newCountries
      );
      return { shiftKey, updatedShift, timestamp: newTimestamp };
    } catch (error) {
      toast.error("فشل تحديث عدد الزوار. جارِ التراجع.");
      return rejectWithValue({ shiftKey, originalShift }); // Revert on failure.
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

    // Optimistic update.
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

/**
 * Thunk to save the current day's shift data to the historical log.
 */
export const saveCurrentShiftsToHistory = createAsyncThunk(
  "app/saveToHistory",
  async (
    payload: { dateToSave?: string } | void,
    { getState, rejectWithValue }
  ) => {
    const state = getState() as { app: AppSliceState };
    const { shifts, sessionHistory } = state.app;

    const dateToSave = payload?.dateToSave;

    // Use the provided date for automatic saves, or the current date for manual saves.
    const effectiveTimestamp = dateToSave || new Date().toISOString();

    try {
      const updatedHistory = await firebaseService.saveAllShiftsToHistory(
        shifts,
        sessionHistory,
        effectiveTimestamp
      );
      toast.success("تم حفظ الجلسة بنجاح.");
      return updatedHistory;
    } catch (error) {
      toast.error("فشل حفظ الجلسة.");
      return rejectWithValue("فشل حفظ الجلسة");
    }
  }
);

/**
 * Thunk to clear all data for the current shifts (e.g., at the start of a new day).
 */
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

// --- History Deletion Thunks ---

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

// --- Definitions Thunks (Countries, Reviewers) ---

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
  // `reducers` are for synchronous actions that directly mutate the state.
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
  // `extraReducers` handle actions dispatched by other parts of the app,
  // particularly the state changes related to async thunks (pending, fulfilled, rejected).
  extraReducers: (builder) => {
    builder
      // --- Initialization ---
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

      // --- UI & Live Data Updates ---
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

      // --- History Deletion with Pending States ---
      .addCase(deleteShiftFromHistory.pending, (state, action) => {
        state.pendingDeletions.push(action.meta.arg.dateKey);
      })
      .addCase(deleteShiftFromHistory.fulfilled, (state, action) => {
        state.sessionHistory = action.payload;
        state.pendingDeletions = state.pendingDeletions.filter(
          (k) => k !== action.meta.arg.dateKey
        );
      })
      .addCase(deleteShiftFromHistory.rejected, (state, action) => {
        state.pendingDeletions = state.pendingDeletions.filter(
          (k) => k !== action.meta.arg.dateKey
        );
      })
      .addCase(deleteDayFromHistory.pending, (state, action) => {
        state.pendingDeletions.push(action.meta.arg);
      })
      .addCase(deleteDayFromHistory.fulfilled, (state, action) => {
        state.sessionHistory = action.payload;
        state.pendingDeletions = state.pendingDeletions.filter(
          (k) => k !== action.meta.arg
        );
      })
      .addCase(deleteDayFromHistory.rejected, (state, action) => {
        state.pendingDeletions = state.pendingDeletions.filter(
          (k) => k !== action.meta.arg
        );
      })
      .addCase(deleteMultipleDaysFromHistory.pending, (state, action) => {
        state.pendingDeletions.push(...action.meta.arg);
      })
      .addCase(deleteMultipleDaysFromHistory.fulfilled, (state, action) => {
        state.sessionHistory = action.payload;
        const deletedKeys = new Set(action.meta.arg);
        state.pendingDeletions = state.pendingDeletions.filter(
          (k) => !deletedKeys.has(k)
        );
      })
      .addCase(deleteMultipleDaysFromHistory.rejected, (state, action) => {
        const deletedKeys = new Set(action.meta.arg);
        state.pendingDeletions = state.pendingDeletions.filter(
          (k) => !deletedKeys.has(k)
        );
      })

      // --- Definitions (Countries, Reviewers) ---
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
