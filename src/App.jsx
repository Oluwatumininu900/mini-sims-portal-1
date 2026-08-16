import { Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";
import ProtectedRoute from "./components/common/ProtectedRoute";
import ToastStack from "./components/common/Toast";
import DashboardPage from "./pages/DashboardPage";
import AttendancePage from "./pages/AttendancePage";
import FeesPage from "./pages/FeesPage";
import TimetablePage from "./pages/TimetablePage";
import AlertsPage from "./pages/AlertsPage";

export default function App() {
  const toasts = useSelector((s) => s.notifications.toasts);

  return (
    <div className="min-h-screen w-full bg-bg text-ink font-sans">
      <div className="flex">
        <Sidebar />
        <div className="flex-1 min-w-0">
          <Topbar />
          <main className="p-5 md:p-7 max-w-6xl mx-auto">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/attendance" element={<AttendancePage />} />
              <Route path="/fees" element={<FeesPage />} />
              <Route path="/timetable" element={<TimetablePage />} />
              <Route
                path="/alerts"
                element={
                  <ProtectedRoute roles={["admin"]}>
                    <AlertsPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </main>
        </div>
      </div>
      <ToastStack toasts={toasts} retryHandlers={{}} />
    </div>
  );
}