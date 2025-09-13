import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Signup.css";

import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
const Signup = () => {
  const [signState, setSignState] = useState("Sign In");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLaoding] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const navigate = useNavigate();
  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    setSelectedFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result); // Set the image preview URL
      };
      reader.readAsDataURL(file);
    }
  };
  const uploadimage = async () => {
    if (!selectedFile) {
      throw new Error("No file selected");
    }
    console.log("image und");
    const formData = new FormData();
    formData.append("file", selectedFile); // Use the actual file object
    formData.append("upload_preset", "myReduxApp");
    formData.append("cloud_name", "dx3ffenhw");

    try {
      const response = await axios.post(
        "https://api.cloudinary.com/v1_1/dx3ffenhw/image/upload",
        formData
      );
      if (response.status === 200) {
        const imageUrl = response.data.secure_url; // Secure URL of the uploaded image
        console.log(imageUrl + " image");
        return imageUrl;
      }
    } catch (error) {
      throw new Error(error.message || "Image upload failed");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    toast.dismiss();
    if (!name.trim() || !email.trim() || !password.trim() || !selectedFile) {
      toast.error("All fields Required");
      return;
    }

    const nameregex = /^[A-Za-z ]+$/;
    const emailregex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const passwordregex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6}$/;

    if (
      !nameregex.test(name) ||
      !emailregex.test(email) ||
      !passwordregex.test(password)
    ) {
      toast.error("Validation failed");
      return;
    }
    setLaoding(true);

    const imageUrl = await uploadimage();
    const userData = {
      name,
      email,
      password,
      image: imageUrl,
    };
    try {
      const response = await axios.post(
        "http://localhost:3000/auth/register",
        userData,
        {
          withCredentials: true, // Allow sending cookies
        }
      );
      if (response.status === 201) {
        toast.success("Signup successful! Redirecting to login...", {
          position: "top-center",
          autoClose: 2000,
        });
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      }
    } catch (error) {
      setLaoding(false);
      alert(error.message);
      toast.error(error.code.split("/")[1].split("-").join(" "));
    }
  };
  return (
    <div className="login">
      <ToastContainer
        position="top-center"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
      <img src="" alt="" className="login-logo" />
      <img src="" alt="" className="login-logo" />
      {loading ? (
        <div className="login-spinner">Loading...</div>
      ) : (
        <div className="login-form">
          <h1>Sign Up</h1>
          <form>
            {imagePreview && (
              <div className="image-preview">
                <img
                  src={imagePreview}
                  alt="Preview"
                  style={{ width: "80px", height: "80px", borderRadius: "50%" }}
                />
              </div>
            )}
            <input
              type="file"
              name="file"
              accept="image/*"
              onChange={handleImageChange}
            />
            <input
              type="text"
              onChange={(e) => {
                setName(e.target.value);
              }}
              placeholder="Name"
              value={name}
            />
            <></>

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

            <button onClick={handleSubmit}>Sign Up</button>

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
              Already have an account?<span onClick={()=>{
                navigate("/login")
              }}>Sign In Now</span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Signup;
