import React, { useEffect, useState } from "react";
import "./Login.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";

const Login = () => {
  const [signState, setSignState] = useState("Sign In");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLaoding] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLaoding(false);
    toast.dismiss();
    if (!email.trim() || !password.trim()) {
      toast.error("All fields Required");
      return;
    }

    const emailregex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const passwordregex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6}$/;

    if (!emailregex.test(email)) {
      toast.error("Invalid Email");
      return;
    }
    if (!passwordregex.test(password)) {
      toast.error("Invalid Password");
      return;
    }
    const userData = {
      email,
      password,
    };
    try {
      setLaoding(true);
      const response = await axios.post(
        "http://localhost:3000/auth/login",
        userData,
        {
          withCredentials: true,
        }
      );
      if (response.status === 201) {
        toast.success("Signup successful! Redirecting to login...", {
          position: "top-center",
          autoClose: 1000,
        });

        setTimeout(() => {
          navigate("/home");
        }, 1000);
      }
    } catch (error) {
      setLaoding(false);
    }
  };
  return (
    <div className="login">
      <img src="" alt="" className="login-logo" />
      {loading ? (
        <div className="login-spinner">Loading...</div>
      ) : (
        <div className="login-form">
          <h1>Sign In</h1>
          <ToastContainer />
          <form>
            <input
              type="email"
              onChange={(e) => {
                setEmail(e.target.value);
              }}
              placeholder="Email"
              value={email}
            />
            <input
              type="password"
              onChange={(e) => {
                setPassword(e.target.value);
              }}
              placeholder="Password"
              value={password}
            />
            <button onClick={handleLogin}>Sign In</button>
            <div className="form-help">
              <div className="remember">
                <input type="checkbox" />
                <label htmlFor="">Remember Me</label>
                <p>Need Help?</p>
              </div>
            </div>
          </form>
          <div className="form-switch">
            <p>
              New User?<span onClick={()=>{
                navigate("/signup")
              }}>Sign Up Now</span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
