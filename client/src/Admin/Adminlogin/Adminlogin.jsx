import React, { useEffect, useState } from "react";
import "./AdminLogin.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    const token = Cookies.get("admintoken");
    console.log(token);
    if (token) {
      navigate("/adminhome", { replace: true });
    } else {
      navigate("/admin", { replace: true });
    }
  }, []);
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    toast.dismiss();
    setLoading(false);
    if (!email.trim() || !password.trim()) {
      toast.error("All fields are required");
      return;
    }

    // const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    // const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,}$/;

    // if (!emailRegex.test(email)) {
    //   toast.error("Invalid email");
    //   return;
    // }

    // if (!passwordRegex.test(password)) {
    //   toast.error("Invalid password");
    //   return;
    // }
    
    const adminData = {
      email,
      password,
    };

    try {
      setLoading(true);
      const response = await axios.post(
        "http://localhost:3000/admin/login",
        adminData,
        {
          withCredentials: true,
        }
      );
console.log(response )
      if (response.status === 201) {console.log(response.status)
        toast.success("Admin login successful! Redirecting...", {
          position: "top-center",
          autoClose: 1000,
        });
        setTimeout(() => {
          navigate("/adminhome");
        }, 1000);
      }
    } catch (error) {console.log(error.message+" messages")
      setLoading(false);
      toast.error("Login failed. Please check your credentials.");
    }
  };

  return loading ? (
    <div className="login-spinner">Loading...</div>
  ) : (
    <div className="admin-login">
      <div className="admin-login-form">
        <h1>Admin Sign In</h1>
        <ToastContainer />
        <form>
          <input
            type="email"
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Admin Email"
            value={email}
          />
          <input
            type="password"
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Admin Password"
            value={password}
          />
          <button onClick={handleAdminLogin}>Sign In</button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
