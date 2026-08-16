import { configureStore } from "@reduxjs/toolkit";
import attendanceReducer from "../features/attendance/attendanceSlice";
import financeReducer from "../features/finance/financeSlice";
import scheduleReducer from "../features/schedule/scheduleSlice";
import notificationsReducer from "../features/notifications/notificationsSlice";
import studentsReducer from "../features/students/studentsSlice";
import sessionReducer from "../features/session/sessionSlice";
import reviewsReducer from "../features/reviews/reviewsSlice";

export const store = configureStore({
  reducer: {
    attendance: attendanceReducer,
    finance: financeReducer,
    schedule: scheduleReducer,
    notifications: notificationsReducer,
    students: studentsReducer,
    session: sessionReducer,
    reviews: reviewsReducer,
  },
});