// src/App.jsx
import React from "react";
import { Routes, Route, useNavigate, useParams } from "react-router-dom";
import "./App.css";

import AppLanding from "./AppLanding";
import { AdminDashboard } from "./apps/pages/admin/AdminDashboard";
import { UserDashboard } from "./apps/pages/user/UserDashboard";
import { OwnerDashboard } from "./apps/pages/owner/OwnerDashboard";
import NotFound from "./apps/pages/NotFound";

import Auth from "./apps/components/Auth";
import ProtectedRoute from "./apps/components/ProtectedRoute";

function Landing() {
  const navigate = useNavigate();

  return (
    <div className="app-container">
      <header className="app-header">
        <h1 className="app-title">Store Ratings Platform</h1>
        <p className="app-subtitle">
          Rate stores, manage users, and track performance — all in one place.
        </p>
      </header>

      <main className="roles-container">
        <h2 className="roles-heading">Choose Your Role</h2>
        <div className="roles-grid">
          <div className="role-card">
            <h3>System Administrator</h3>
            <p>Manage users, stores, and view system-wide statistics.</p>
            <button
              className="role-btn"
              onClick={() => navigate("/admin-login")}
            >
              Login as Admin
            </button>
          </div>

          <div className="role-card">
            <h3>Normal User</h3>
            <p>Sign up, explore stores, and submit ratings from 1–5.</p>
            <button
              className="role-btn"
              onClick={() => navigate("/login")}
            >
              Login / Signup
            </button>
          </div>

          <div className="role-card">
            <h3>Store Owner</h3>
            <p>Track your store’s ratings and see who rated you.</p>
            <button
              className="role-btn"
              onClick={() => navigate("/owner-login")}
            >
              Login as Store Owner
            </button>
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <p>© {new Date().getFullYear()} Store Ratings App. All rights reserved.</p>
      </footer>
    </div>
  );
}

function LoginWrapper() {
  const { role } = useParams();
  return <Auth role={role || "user"} />;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Auth role="user" />} />
      <Route path="/owner-login" element={<Auth role="store_owner" />} />
      <Route path="/admin-login" element={<Auth role="admin" />} />
      <Route path="/login/:role" element={<LoginWrapper />} />
      <Route
        path="/user"
        element={
          <ProtectedRoute>
            <UserDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/owner"
        element={
          <ProtectedRoute>
            <OwnerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
