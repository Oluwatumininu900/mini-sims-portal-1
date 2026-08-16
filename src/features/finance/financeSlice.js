import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api, withRetry, apiErrorMessage } from "../../services/api";

export const fetchInvoices = createAsyncThunk(
  "finance/fetchInvoices",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await withRetry(() => api.get("/invoices"));
      return data;
    } catch (err) {
      return rejectWithValue(apiErrorMessage(err));
    }
  }
);

// Optimistic payment: balance is deducted client-side immediately (see recordPaymentOptimistic),
// then confirmed or rolled back once the server responds.
export const recordPayment = createAsyncThunk(
  "finance/recordPayment",
  async ({ invoiceId, studentId, amount }, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/invoices/${invoiceId}`, { status: "paid" });
      return { ...data, amount, studentId };
    } catch (err) {
      return rejectWithValue({ invoiceId, studentId, amount, message: apiErrorMessage(err) });
    }
  }
);

const initialState = {
  invoices: [],
  pendingAdjustments: {}, // studentId -> amount temporarily deducted, for rollback
  status: "idle",
  error: null,
};

const financeSlice = createSlice({
  name: "finance",
  initialState,
  reducers: {
    recordPaymentOptimistic(state, action) {
      const { studentId, amount } = action.payload;
      state.pendingAdjustments[studentId] = (state.pendingAdjustments[studentId] || 0) + amount;
    },
    rollbackPayment(state, action) {
      const { studentId, amount } = action.payload;
      state.pendingAdjustments[studentId] = Math.max(0, (state.pendingAdjustments[studentId] || 0) - amount);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInvoices.pending, (state) => { state.status = "loading"; state.error = null; })
      .addCase(fetchInvoices.fulfilled, (state, action) => { state.status = "succeeded"; state.invoices = action.payload; })
      .addCase(fetchInvoices.rejected, (state, action) => { state.status = "failed"; state.error = action.payload; })
      .addCase(recordPayment.fulfilled, (state, action) => {
        const inv = state.invoices.find((i) => i.id === action.payload.id);
        if (inv) inv.status = "paid";
        // Optimistic deduction stays applied; nothing to roll back on success.
      })
      .addCase(recordPayment.rejected, (state, action) => {
        const { studentId, amount } = action.payload || {};
        if (studentId != null) state.pendingAdjustments[studentId] = Math.max(0, (state.pendingAdjustments[studentId] || 0) - amount);
      });
  },
});

export const { recordPaymentOptimistic, rollbackPayment } = financeSlice.actions;
export default financeSlice.reducer;

// Selector: balance owed by a student = sum(unpaid/partial invoice amounts) - pending optimistic deductions.
export const selectBalanceForStudent = (state, studentId) => {
  const owed = state.finance.invoices
    .filter((i) => i.studentId === studentId && i.status !== "paid")
    .reduce((sum, i) => sum + i.amount, 0);
  const pending = state.finance.pendingAdjustments[studentId] || 0;
  return Math.max(0, owed - pending);
};