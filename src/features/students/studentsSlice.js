import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api, withRetry, apiErrorMessage } from "../../services/api";

export const fetchStudents = createAsyncThunk(
  "students/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await withRetry(() => api.get("/students"));
      return data;
    } catch (err) {
      return rejectWithValue(apiErrorMessage(err));
    }
  }
);

const initialState = { list: [], status: "idle", error: null };

const studentsSlice = createSlice({
  name: "students",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudents.pending, (state) => { state.status = "loading"; state.error = null; })
      .addCase(fetchStudents.fulfilled, (state, action) => { state.status = "succeeded"; state.list = action.payload; })
      .addCase(fetchStudents.rejected, (state, action) => { state.status = "failed"; state.error = action.payload; });
  },
});

export default studentsSlice.reducer;