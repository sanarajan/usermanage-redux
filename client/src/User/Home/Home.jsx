import React, { useEffect, useState } from "react";
import "./Home.css";
import { useDispatch, useSelector } from "react-redux";
import { addUser, clearUser } from "../../utils/userSlice";
import axios from "axios";
import Cookies from "js-cookie";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Header from "./Header";
const HomePage = () => {
  // const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userImage, setUserImage] = useState("https://via.placeholder.com/150");
  const [previewImage, setPreviewImage] = useState(null);
  const [image, setImage] = useState(null);
  const navigate = useNavigate();
  const disptch = useDispatch();

  useEffect(() => {
    const token = Cookies.get("token");
    if (!token) {
      navigate("/login", { replace: true });
    } else {
      window.history.pushState(null, null, window.location.href);
      const handlePopState = () => {
        window.history.pushState(null, null, window.location.href);
      };
      window.addEventListener("popstate", handlePopState);
      return () => {
        window.removeEventListener("popstate", handlePopState);
      };
    }
  }, [navigate]);
  const clintUsers = useSelector((store) => store.user.clientUser);
  const fetchProfile = async () => {
    try {
      if (!clintUsers || clintUsers.length === 0) {
        const response = await axios.get("http://localhost:3000/auth/profile", {
          withCredentials: true,
        });
        if (response.status === 200) {
          const userdetails = response.data.user;
          if (userdetails) {
            disptch(addUser(userdetails));
          }
        } else if (response.status === 403) {
          console.log("Access forbidden:", response.message);
        }
      }
    } catch (error) {
      console.error("Error fetching profile:", error.message);
    }
  };
  useEffect(() => {
    fetchProfile();
  }, [disptch, clintUsers]);

  const handleOpenModal = () => {
    setPreviewImage(clintUsers[0].image);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (clintUsers && clintUsers[0]) {
      setImage(clintUsers[0].image || null);
      setUserImage(clintUsers[0].image || "https://via.placeholder.com/150");
      setPreviewImage(clintUsers[0].image || "https://via.placeholder.com/150");
      setImage(clintUsers[0].image || "https://via.placeholder.com/150");
    }
    setIsModalOpen(false);
  };

  const handleImageChange = (event) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      setImage(file);
      setPreviewImage(URL.createObjectURL(file));
    }
  };
  const uploadimage = async () => {
    if (!image) {
      throw new Error("No file selected");
    }
    console.log("image und");
    const formData = new FormData();
    formData.append("file", image);
    formData.append("upload_preset", "myReduxApp");
    formData.append("cloud_name", "dx3ffenhw");
    try {
      const response = await axios.post(
        "https://api.cloudinary.com/v1_1/dx3ffenhw/image/upload",
        formData
      );
      if (response.status === 200) {
        const imageUrl = response.data.secure_url;
        return imageUrl;
      }
    } catch (error) {
      throw new Error(error.message || "Image upload failed");
    }
  };
  const handleSaveImage = async () => {
    if (!image) {
      alert("No image selected.");
      return;
    }

    const validImageTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
    ];

    const imageFile = image;
    if (!imageFile || !validImageTypes.includes(imageFile.type)) {
      alert(
        "Invalid file type. Please upload an image file (JPEG, PNG, GIF, or WebP)."
      );
      return;
    }

    try {
      const imageUrl = await uploadimage();
      console.log(imageUrl + " image");

      const userData = {
        image: imageUrl,
      };
      const response = await axios.post(
        "http://localhost:3000/auth/editUser",
        userData, // Pass the image data as the body
        {
          withCredentials: true, // Allow sending cookies
        }
      );
      if (response.status === 200) {
        const editerData = response.data.userData;
        disptch(clearUser());
        disptch(addUser(editerData));
        toast.success("Image updated successfully...", {
          position: "top-center",
          autoClose: 1000,
          onClose: handleCloseModal,
        });
      }
    } catch (apiError) {
      console.error(
        "API call failed:",
        apiError.response?.data || apiError.message
      );
      alert("Failed to upload the image. Please try again.");
    }
  };
  const handleLoginLogout = () => {
    Cookies.remove("token");
    disptch(clearUser());
    navigate("/login", { replace: true });
  };
  return (
    <div>
      <Header/>
      {/* Header Section */}
      <header className="header">
        <div className="logo">
          User Profile:{" "}
          {clintUsers && clintUsers.length > 0 ? clintUsers[0].name : "no name"}
        </div>
        <nav>
          <button className="login-logout-button" onClick={handleLoginLogout}>
            LOGOUT
          </button>
        </nav>
      </header>

      {/* User Profile Section */}
      <section className="profile-section">
        <ToastContainer />
        <div className="profile-card">
          <div className="image-container">
            <img
              src={
                clintUsers && clintUsers.length > 0
                  ? clintUsers[0].image
                  : "no name"
              }
              alt="User Profile"
              className="profile-image"
            />
            <button className="edit-button" onClick={handleOpenModal}>
              Edit
            </button>
          </div>
          <h2 className="profile-name">
            {" "}
            {clintUsers && clintUsers.length > 0
              ? clintUsers[0].name
              : "no name"}
          </h2>
          <p className="profile-email">
            {" "}
            {clintUsers && clintUsers.length > 0
              ? clintUsers[0].email
              : "no name"}
          </p>
        </div>
      </section>

      {/* Modal for Image Edit */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Edit Profile Image</h2>
            {/* Display the current or newly selected image */}
            <img src={previewImage} alt="Preview" className="modal-image" />
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="image-upload"
            />
            <div className="modal-actions">
              <button className="save-button" onClick={handleSaveImage}>
                Save
              </button>
              <button className="cancel-button" onClick={handleCloseModal}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomePage;
