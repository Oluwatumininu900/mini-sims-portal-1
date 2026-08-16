import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api, withRetry, apiErrorMessage } from "../../services/api";

export const fetchNotifications = createAsyncThunk(
  "notifications/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await withRetry(() => api.get("/notifications"));
      return data;
    } catch (err) {
      return rejectWithValue(apiErrorMessage(err));
    }
  }
);

const initialState = { items: [], toasts: [], status: "idle", error: null };

const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    markRead(state, action) {
      const n = state.items.find((i) => i.id === action.payload);
      if (n) n.read = true;
    },
    toastAdd: {
      reducer(state, action) { state.toasts.push(action.payload); },
      prepare({ kind, title, body, onRetryTag }) {
        return { payload: { id: crypto.randomUUID(), kind, title, body, onRetryTag } };
      },
    },
    toastRemove(state, action) { state.toasts = state.toasts.filter((t) => t.id !== action.payload); },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => { state.status = "loading"; })
      .addCase(fetchNotifications.fulfilled, (state, action) => { state.status = "succeeded"; state.items = action.payload; })
      .addCase(fetchNotifications.rejected, (state, action) => { state.status = "failed"; state.error = action.payload; });
  },
});

export const { markRead, toastAdd, toastRemove } = notificationsSlice.actions;
export default notificationsSlice.reducer;