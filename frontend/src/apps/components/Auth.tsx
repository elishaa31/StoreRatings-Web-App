// src/apps/components/Auth.tsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import ApiClient, { CreateUserDTO } from "../api/apiClient";
import "./userAuth.css";

interface AuthProps {
  role: "user" | "store_owner" | "admin"; // pass role when rendering
}

const Auth: React.FC<AuthProps> = ({ role }) => {
  const [data, setData] = useState<{ name?: string; address?: string; storeName?: string; email: string; password: string }>({
    name: "",
    address: "",
    storeName: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [isSignup, setIsSignup] = useState(false); // Only for users
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setData({ ...data, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const apiClient = new ApiClient();

    try {
      if (isSignup && role === "user") {
        // Signup only for users
        const payload: CreateUserDTO = {
          name: data.name!,
          address: data.address!,
          email: data.email,
          password: data.password,
          role: "user",
        };
        await apiClient.createUser(payload);
        setMessage("Signup successful! You can now login.");
        setIsSignup(false);
        setData({ name: "", address: "", storeName: "", email: "", password: "" });
        return;
      }

      // Login for all roles
      const res = await apiClient.loginUser(data.email, data.password);

      if (role !== res.user.role) {
        Swal.fire({
          icon: "error",
          title: "Unauthorized",
          text: `You must log in with a ${role} account.`,
        });
        return;
      }

      localStorage.setItem("token", res.token);
      localStorage.setItem("role", res.user.role);
      localStorage.setItem("user", JSON.stringify(res.user));

      if (res.user.role === "admin") navigate("/admin");
      else if (res.user.role === "store_owner") navigate("/owner");
      else navigate("/user");
    } catch (err: any) {
      Swal.fire({
        icon: "error",
        title: isSignup ? "Signup Failed" : "Login Failed",
        text: err.response?.data?.message || "Something went wrong",
      });
    } finally {
      setLoading(false);
    }
  };

  const getTitle = () => {
    if (role === "admin") return "Admin Login";
    if (role === "store_owner") return "Owner Login";
    return isSignup ? "Create Account" : "User Login";
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2 className="auth-title">{getTitle()}</h2>

        <form onSubmit={handleSubmit} className="auth-form">
          {/* Signup fields for users */}
          {role === "user" && isSignup && (
            <>
              <div className="form-group">
                <label>Name</label>
                <input type="text" name="name" value={data.name} onChange={handleChange} required />
              </div>

              <div className="form-group">
                <label>Address</label>
                <textarea name="address" value={data.address} onChange={handleChange} rows={3} required />
              </div>
            </>
          )}

          {/* Store Name for store owner */}
          {role === "store_owner" && (
            <div className="form-group">
              <label>Store Name</label>
              <input type="text" name="storeName" value={data.storeName} onChange={handleChange} required />
            </div>
          )}

          {/* Email & Password for all */}
          <div className="form-group">
            <label>Email</label>
            <input type="email" name="email" value={data.email} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input type="password" name="password" value={data.password} onChange={handleChange} required />
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? "Please wait..." : isSignup ? "Sign Up" : "Login"}
          </button>
        </form>

        {/* Toggle for users */}
        {role === "user" && (
          <p className="switch-text">
            {isSignup ? "Already have an account?" : "New user?"}{" "}
            <button type="button" className="link-btn" onClick={() => { setIsSignup(!isSignup); setMessage(""); }}>
              {isSignup ? "Login here" : "Create account"}
            </button>
          </p>
        )}

        {message && <p className="message">{message}</p>}
      </div>
    </div>
  );
};

export default Auth;
