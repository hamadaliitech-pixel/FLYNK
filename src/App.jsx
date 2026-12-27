import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import MainLayout from "./Layouts/Mainlayout";
import Maintenance from "./components/Maintainance";
import ForgotPassword from "./AuthPages/ForgetPassword";
import Login from "./AuthPages/Login";
import Signup from "./AuthPages/Sign";
import ResetPassword from "./AuthPages/ResetPassword";

import Feed from "./AppPages/Feed";
import Profile from "./AppPages/Profile";

function App() {
  const { loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F3EEE3]">
        <p className="text-lg text-[#D9541E]">Loading...</p>
      </div>
    );
  }

  if (import.meta.env.VITE_MAINTENANCE_MODE === "true") {
    return <Maintenance />;
  }
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/reset-password/:token" element={<ResetPassword />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Authentication routes */}
      <Route
        path="/signup"
        element={isAuthenticated ? <Navigate to="/Feed" replace /> : <Signup />}
      />

      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/Feed" replace /> : <Login />}
      />

      {/* Protected application */}
      <Route
        element={
          isAuthenticated ? <MainLayout /> : <Navigate to="/login" replace />
        }
      >
        <Route path="/Feed" element={<Feed />} />
        <Route path="/links" element={<Feed />} />
        <Route path="/Profile" element={<Profile />} />
      </Route>

      {/* Default route */}
      <Route
        path="*"
        element={<Navigate to={isAuthenticated ? "/Feed" : "/login"} replace />}
      />
    </Routes>
  );
}

export default App;
