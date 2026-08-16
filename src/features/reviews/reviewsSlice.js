import { createSlice } from "@reduxjs/toolkit";

// Tracks admin follow-up on flagged students. Client-only (no backend
// resource for this yet) — same pattern as the attendance audit log.
const initialState = { byStudentId: {} };

const reviewsSlice = createSlice({
  name: "reviews",
  initialState,
  reducers: {
    markReviewed(state, action) {
      const { studentId, note } = action.payload;
      state.byStudentId[studentId] = { reviewed: true, note, at: new Date().toLocaleString() };
    },
    clearReview(state, action) {
      delete state.byStudentId[action.payload];
    },
  },
});

export const { markReviewed, clearReview } = reviewsSlice.actions;
export default reviewsSlice.reducer;