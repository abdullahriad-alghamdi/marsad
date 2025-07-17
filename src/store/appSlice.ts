import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import * as firebaseService from "../services/firebaseService";
import {
  AppState,
  ShiftKey,
  CounterKey,
  ShiftData,
  CountryDefinition,
  ReviewerDefinition,
} from "../types";

type AppStatus = "idle" | "loading" | "succeeded" | "failed";

interface AppSliceState extends AppState {
  status: AppStatus;
  error: string | null;
  currentPage: "dashboard" | "reports";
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
      toast.error("Failed to load initial data. Using default settings.");
      return rejectWithValue("Failed to load initial data from Firebase.");
    }
  }
);

export const updateTheme = createAsyncThunk(
  "app/updateTheme",
  async (newTheme: "light" | "dark", { dispatch }) => {
    dispatch(appSlice.actions.setTheme(newTheme));
    await firebaseService.updateTheme(newTheme);
    return newTheme;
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
    if (!currentShift) return rejectWithValue("Shift not found");

    const originalValue = currentShift[counterKey];
    let newValue: number;
    if (operation === "increment") newValue = originalValue + 1;
    else if (operation === "decrement")
      newValue = Math.max(0, originalValue - 1);
    else if (operation === "set" && typeof value === "number")
      newValue = Math.max(0, value);
    else return rejectWithValue("Invalid operation");

    const optimisticUpdatePayload = { shiftKey, counterKey, value: newValue };
    dispatch(appSlice.actions.updateCounterOptimistic(optimisticUpdatePayload));

    try {
      await firebaseService.setCounterValue(shiftKey, counterKey, newValue);
      return { shiftKey, counterKey, value: newValue };
    } catch (error) {
      toast.error("Failed to update counter. Reverting.");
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
    if (!currentShift) return rejectWithValue("Shift not found");
    const updatedShift = await firebaseService.addOrUpdateCountry(
      shiftKey,
      currentShift,
      countryName,
      visitors,
      allCountries
    );
    if (updatedShift) return { shiftKey, updatedShift };
    toast.error(`Country "${countryName}" does not exist.`);
    return rejectWithValue("Country does not exist");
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
    if (!originalShift) return rejectWithValue("Shift not found");

    const newCountries = originalShift.countries.map((c) => ({ ...c }));
    const country = newCountries[countryIndex];
    if (!country) return rejectWithValue("Country index out of bounds");

    if (operation === "increment") country.visitors++;
    else if (operation === "decrement")
      country.visitors = Math.max(0, country.visitors - 1);
    else if (operation === "set" && value !== undefined)
      country.visitors = Math.max(0, value);

    newCountries.sort((a, b) => b.visitors - a.visitors);
    const updatedShift: ShiftData = {
      ...originalShift,
      countries: newCountries,
    };

    dispatch(appSlice.actions.setShiftData({ shiftKey, data: updatedShift }));

    try {
      await firebaseService.updateCountryVisitors(shiftKey, newCountries);
      return { shiftKey, updatedShift };
    } catch (error) {
      toast.error("Failed to update visitors. Reverting.");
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
    if (!originalShift) return rejectWithValue("Shift not found");

    const newCountries = [...originalShift.countries];
    const [deleted] = newCountries.splice(countryIndex, 1);
    if (!deleted) return rejectWithValue("Country not found");
    const updatedShift: ShiftData = {
      ...originalShift,
      countries: newCountries,
    };

    dispatch(appSlice.actions.setShiftData({ shiftKey, data: updatedShift }));

    try {
      await firebaseService.deleteCountryFromShift(shiftKey, newCountries);
      toast.success(`Deleted ${deleted.name} successfully.`);
      return { shiftKey, updatedShift };
    } catch (error) {
      toast.error("Failed to delete country. Reverting.");
      return rejectWithValue({ shiftKey, originalShift });
    }
  }
);

export const saveCurrentShiftsToHistory = createAsyncThunk(
  "app/saveToHistory",
  async (_, { getState, rejectWithValue }) => {
    const state = getState() as { app: AppSliceState };
    const { shifts, sessionHistory } = state.app;
    try {
      const updatedHistory = await firebaseService.saveAllShiftsToHistory(
        shifts,
        sessionHistory
      );
      toast.success("Session saved successfully.");
      return updatedHistory;
    } catch (error) {
      toast.error("Failed to save session.");
      return rejectWithValue("Failed to save session");
    }
  }
);

export const clearAllShifts = createAsyncThunk(
  "app/clearAllShifts",
  async (_, { rejectWithValue }) => {
    try {
      const clearedShifts = await firebaseService.clearAllShiftData();
      toast.success("All shift data cleared.");
      return clearedShifts;
    } catch (error) {
      toast.error("Failed to clear shifts.");
      return rejectWithValue("Failed to clear shifts");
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
      toast.success("Shift deleted from history.");
      return updatedHistory;
    } catch (error) {
      toast.error("Failed to delete shift from history.");
      return rejectWithValue("Failed to delete history shift.");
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
      toast.success("Day deleted from history.");
      return updatedHistory;
    } catch (error) {
      toast.error("Failed to delete day from history.");
      return rejectWithValue("Failed to delete history day.");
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
      toast.success(`${dateKeys.length} day(s) deleted from history.`);
      return updatedHistory;
    } catch (error) {
      toast.error("Failed to delete days from history.");
      return rejectWithValue("Failed to delete history days.");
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
      toast.success(
        `Country ${result.newCountry.arabicName} added successfully.`
      );
      return result.newCountry;
    }
    toast.error(result.error || "An unexpected error occurred.");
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
        `Reviewer ${result.newReviewer.arabicName} added successfully.`
      );
      return result.newReviewer;
    }
    toast.error(result.error || "An unexpected error occurred.");
    return rejectWithValue(result.error);
  }
);

// --- Slice Definition ---

const appSlice = createSlice({
  name: "app",
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<"light" | "dark">) => {
      state.theme = action.payload;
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
    setCurrentPage: (state, action: PayloadAction<"dashboard" | "reports">) => {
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
          state.currentShiftKey = action.payload.currentShiftKey;
          state.theme = action.payload.theme;
          state.shifts = action.payload.shifts;
          state.sessionHistory = action.payload.sessionHistory;
          state.allCountries = action.payload.allCountries;
          state.allReviewers = action.payload.allReviewers;
        }
      )
      .addCase(initializeAppState.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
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
      .addCase(updateCountryVisitors.rejected, (state, action) => {
        const payload = action.payload as {
          shiftKey: ShiftKey;
          originalShift: ShiftData;
        };
        if (payload) {
          state.shifts[payload.shiftKey] = payload.originalShift; // Revert
        }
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
        }
      })
      .addCase(saveCurrentShiftsToHistory.fulfilled, (state, action) => {
        state.sessionHistory = action.payload;
      })
      .addCase(clearAllShifts.fulfilled, (state, action) => {
        state.shifts = action.payload;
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
      );
  },
});

export const {
  setTheme,
  setCurrentShiftKey,
  setShiftData,
  updateCounterOptimistic,
  setCurrentPage,
} = appSlice.actions;
export default appSlice.reducer;
