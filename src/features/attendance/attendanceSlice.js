import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api, withRetry, apiErrorMessage } from "../../services/api";

const today = () => new Date().toISOString().slice(0, 10);

export const fetchAttendance = createAsyncThunk(
  "attendance/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await withRetry(() => api.get(`/attendance?date=${today()}`));
      return data;
    } catch (err) {
      return rejectWithValue(apiErrorMessage(err));
    }
  }
);

// Optimistic mark: UI updates immediately via the pending reducer below,
// then this thunk confirms or the rejection triggers a rollback in the component/slice.
export const markAttendance = createAsyncThunk(
  "attendance/mark",
  async ({ studentId, status }, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/attendance", { studentId, date: today(), status });
      return data;
    } catch (err) {
      return rejectWithValue({ studentId, message: apiErrorMessage(err) });
    }
  }
);

const initialState = {
  byStudentId: {},   // studentId -> { status, pending, recordId }
  auditLog: [],
  status: "idle",     // idle | loading | succeeded | failed
  error: null,
};

const attendanceSlice = createSlice({
  name: "attendance",
  initialState,
  reducers: {
    markOptimistic(state, action) {
      const { studentId, status } = action.payload;
      const prev = state.byStudentId[studentId]?.status || "unmarked";
      state.byStudentId[studentId] = { status, pending: true, prev };
    },
    rollbackMark(state, action) {
      const { studentId } = action.payload;
      const entry = state.byStudentId[studentId];
      if (entry) state.byStudentId[studentId] = { status: entry.prev || "unmarked", pending: false };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAttendance.pending, (state) => { state.status = "loading"; state.error = null; })
      .addCase(fetchAttendance.fulfilled, (state, action) => {
        state.status = "succeeded";
        action.payload.forEach((rec) => { state.byStudentId[rec.studentId] = { status: rec.status, pending: false, recordId: rec.id }; });
      })
      .addCase(fetchAttendance.rejected, (state, action) => { state.status = "failed"; state.error = action.payload; })
      .addCase(markAttendance.fulfilled, (state, action) => {
        const rec = action.payload;
        state.byStudentId[rec.studentId] = { status: rec.status, pending: false, recordId: rec.id };
        state.auditLog.unshift({ id: crypto.randomUUID(), studentId: rec.studentId, status: rec.status, at: new Date().toLocaleTimeString() });
        state.auditLog = state.auditLog.slice(0, 15);
      })
      .addCase(markAttendance.rejected, (state, action) => {
        const { studentId } = action.payload || {};
        const entry = state.byStudentId[studentId];
        if (entry) state.byStudentId[studentId] = { status: entry.prev || "unmarked", pending: false };
      });
  },
});

export const { markOptimistic, rollbackMark } = attendanceSlice.actions;
export default attendanceSlice.reducer;