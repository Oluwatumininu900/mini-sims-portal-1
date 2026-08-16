import { createSlice } from "@reduxjs/toolkit";

// Stands in for an auth slice: a role switcher that drives protected routes.
const initialState = {
  role: "admin",           // "admin" | "student"
  currentStudentId: "STU-104",
  simulateFailure: false,  // dev toggle to exercise error banners / retry / rollback paths
};

const sessionSlice = createSlice({
  name: "session",
  initialState,
  reducers: {
    setRole(state, action) { state.role = action.payload; },
    toggleSimulateFailure(state) { state.simulateFailure = !state.simulateFailure; },
  },
});

export const { setRole, toggleSimulateFailure } = sessionSlice.actions;
export default sessionSlice.reducer;