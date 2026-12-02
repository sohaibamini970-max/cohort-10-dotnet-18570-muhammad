import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { TaskProvider } from "./context/TaskContext";
import { MessageProvider } from "./context/MessageContext"

import Login from "./pages/Login";
import Dashboard from "./pages/user/Dashboard";
import Tasks from "./pages/user/Tasks";
import Layout from "./components/Layout";
import UserMessages from "./pages/user/UserMessages";

import TrackingViewAll from "./pages/user/tracking/TrackingViewAll";
import TrackingCompleted from "./pages/user/tracking/TrackingCompleted";
import TrackingPending from "./pages/user/tracking/TrackingPending";
import TrackingOverdue from "./pages/user/tracking/TrackingOverdue";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import Messages from "./pages/admin/Messages";
import AdminCreateTasks from "./pages/admin/AdminCreateTasks";
import AdminAllTasks from "./pages/admin/AdminAllTasks";

import Signup from './pages/Signup'
import AdminTrackViewAll from "./pages/admin/tracking/AdminTrackViewAll";
import AdminTrackCompleted from "./pages/admin/tracking/AdminTrackCompleted";
import AdminTrackPending from "./pages/admin/tracking/AdminTrackPending";
import AdminTrackOverdue from "./pages/admin/tracking/AdminTrackOverdue";
import AdminTrackDeadlinePassed from "./pages/admin/tracking/AdminTrackDeadlinePassed";
import { NotificationProvider } from "./context/NotificationContext";

// Inside the Admin Route block:
function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/" replace />;
}

// Optional: restrict admin routes
function AdminRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" replace />;
  if (user.role !== "admin") return <Navigate to="/dashboard" replace />;
  return children;
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to={user.role === "admin" ? "/admin/dashboard" : "/dashboard"} replace /> : <Login />} />

      <Route path="/signup" element={user ? <Navigate to="/dashboard" replace /> : <Signup />} />
      +   <Route path="/login" element={user ? <Navigate to={user.role === "admin" ? "/admin/dashboard" : "/dashboard"} replace /> : <Login />} />

      {/* Main Layout Routes */}
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>

        {/* Normal User Routes */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/tracking" element={<TrackingViewAll />} />
        <Route path="/tracking/completed" element={<TrackingCompleted />} />
        <Route path="/tracking/pending" element={<TrackingPending />} />
        <Route path="/tracking/overdue" element={<TrackingOverdue />} />
        <Route path="/messages" element={<UserMessages />} />
        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        {/* <Route path="/admin/tasks" element={<AdminRoute><AdminTasks /></AdminRoute>} /> */}
        {/* <Route path="/admin/tracking" element={<AdminRoute><TaskTracking /></AdminRoute>} /> */}
        <Route path="/admin/messages" element={<AdminRoute><Messages /></AdminRoute>} />
        <Route path="/admin/create-task" element={<AdminRoute><AdminCreateTasks /></AdminRoute>} />
        <Route path="/admin/all-tasks" element={<AdminRoute><AdminAllTasks /></AdminRoute>} />

        <Route path="/admin/tracking" element={<AdminRoute><AdminTrackViewAll /></AdminRoute>} />
        <Route path="/admin/tracking/completed" element={<AdminRoute><AdminTrackCompleted /></AdminRoute>} />
        <Route path="/admin/tracking/pending" element={<AdminRoute><AdminTrackPending /></AdminRoute>} />
        <Route path="/admin/tracking/overdue" element={<AdminRoute><AdminTrackOverdue /></AdminRoute>} />
        <Route path="/admin/tracking/deadline-passed" element={<AdminRoute><AdminTrackDeadlinePassed /></AdminRoute>} />


        {/* Shared placeholder routes */}
        <Route path="/completed" element={<div className="text-slate-500">Completed page coming soon...</div>} />
        <Route path="/team" element={<div className="text-slate-500">Team page coming soon...</div>} />
        <Route path="/settings" element={<div className="text-slate-500">Settings page coming soon...</div>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (

    <BrowserRouter>
      <AuthProvider>
        <TaskProvider>
          <MessageProvider>
            <NotificationProvider>
              <AppRoutes />
            </NotificationProvider>
          </MessageProvider>
        </TaskProvider>
      </AuthProvider>
    </BrowserRouter>

  );
}