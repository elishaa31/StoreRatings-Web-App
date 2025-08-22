import React from "react";
import { useNavigate } from "react-router-dom";

export const AppLanding = () => {
  const navigate = useNavigate();
  return (
    <div className="roles-grid">
      <button className="role-btn" onClick={() => navigate("/login/user")}>
        Login / Signup as User
      </button>
      <button className="role-btn" onClick={() => navigate("/login/store_owner")}>
        Login as Store Owner
      </button>
      <button className="role-btn" onClick={() => navigate("/login/admin")}>
        Login as Admin
      </button>
    </div>
  );
};
