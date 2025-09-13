import React, { useEffect, useState } from "react";
import "./Adminhome.css"; // Your CSS file
import "@fortawesome/fontawesome-free/css/all.min.css";
import axios from "axios";
import Cookies from "js-cookie";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useDispatch, useSelector } from "react-redux";
import {
  listUser,
  clearUser,
  updateUser,
  deleteUser,
  filterUser,
} from "../../utils/adminSlice";
import { Modal, Button, Form } from "react-bootstrap";

const HomePage = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();
  const disptch = useDispatch();
  const adminusers = useSelector((store) => store.admin.adminusers);
 // const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [image, setImage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [createModal, setcreateModal] = useState(false);
  const [createname, setCreatename] = useState(null);
  const [createEmail, setCreateEmail] = useState(null);
  const [createPass, setCreatepassword] = useState(null);
  const [createImage, setCreateImage] = useState(
    " https://via.placeholder.com/150"
  );
  const [createPreview, setCreatePreview] = useState(
    "https://via.placeholder.com/150"
  );

  useEffect(() => {
    // const token = Cookies.get("admintoken");
    // if (!token) {console.log("hghgfhfhhhhhhhhhhhh")
    //   navigate("/admin", { replace: true });
    // } else {
    //   window.history.pushState(null, null, window.location.href);
    //   const handlePopState = () => {
    //     window.history.pushState(null, null, window.location.href);
    //   };
    //   window.addEventListener("popstate", handlePopState);
    //   return () => {
    //     window.removeEventListener("popstate", handlePopState);
    //   };
    // }
  }, [navigate]);
  const fetchProfile = async () => {
    try {
      if (!adminusers || adminusers.length === 0) {
        const response = await axios.get("http://localhost:3000/admin/users", {
          withCredentials: true,
        });
        if (response.status === 200) {
          const userdetails = response.data.user;
          if (userdetails) {
            disptch(clearUser());
            disptch(listUser(userdetails));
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
  }, [disptch, adminusers]);
  const handleLoginLogout = () => {
    setIsLoggedIn(!isLoggedIn);
    Cookies.remove("admintoken");
    navigate("/admin", { replace: true });
  };

  const handleDelete = (id) => {
    setCreatename(""); // Resetting form inputs after deletion (potentially problematic)
    setCreateEmail("");
    toast.dismiss();
    toast.info(
      <div style={{ marginTop: "20PX" }}>
        <p>Are you sure you want to delete this user?</p>
        <button
          onClick={() => {
            confirmDelete(id);
            toast.dismiss();
          }}
          style={{
            backgroundColor: "red",
            color: "white",
            padding: "5px 10px",
            border: "none",
            borderRadius: "4px",
            marginRight: "5px",
          }}
        >
          Yes
        </button>
        <button
          onClick={() => toast.dismiss()}
          style={{
            backgroundColor: "gray",
            color: "white",
            padding: "5px 10px",
            border: "none",
            borderRadius: "4px",
          }}
        >
          No
        </button>
      </div>,
      {
        position: "top-center",
        autoClose: false,
        hideProgressBar: true,
        closeOnClick: false,
        draggable: false,
        closeButton: false,
        marginTop: "10px",
      }
    );
  };

  const confirmDelete = async (id) => {
    const userid = id;

    try {
      const response = await axios.delete(
        `http://localhost:3000/admin/deleteUser/${userid}`,
        {
          withCredentials: true,
        }
      );
      if (response.status === 201) {
        disptch(deleteUser({ userid }));
        toast.success("Delete successful..", {
          position: "top-center",
          autoClose: 5000,
          onClose: () => {
            handleModalClose();
          },
        });
      }
    } catch (error) {
      // setLaoding(false)
      toast.error(error.code.split("/")[1].split("-").join(" "));
    }
  };

  //edit user part
  const handleEdit = (user) => {
    setSelectedUser(user);
    setImage(user.image);
    setShowModal(true); // Open modal
  };
  const handleModalClose = () => {
    setShowModal(false);
    setSelectedUser(null);
  };

  const uploadimage = async (image) => {
    if (!image) {
      throw new Error("No file selected");
    }
    console.log("image und");
    const formData = new FormData();
    formData.append("file", image); // Use the actual file object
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
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSelectedUser({ ...selectedUser, [name]: value });
  };
  const handleSaveChanges = async () => {
    if (
      !selectedUser.name.trim() ||
      !selectedUser.email.trim() ||
      !selectedUser.image
    ) {
      toast.error("All fields Required");
      return;
    }

    const nameregex = /^[A-Za-z ]+$/;
    const emailregex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (
      !nameregex.test(selectedUser.name) ||
      !emailregex.test(selectedUser.email)
    ) {
      toast.error("Validation failed");
      return;
    }

    let imageUrl = selectedUser.image;

    if (image) {
      imageUrl = await uploadimage(image);
    }
    const userData = {
      name: selectedUser.name,
      email: selectedUser.email,
      id: selectedUser._id,
      image: imageUrl,
    };
    try {
      const response = await axios.put(
        "http://localhost:3000/admin/updateUser",
        userData,
        {
          withCredentials: true,
        }
      );
      if (response.status === 200) {
        const userData = response.data.user;

        disptch(clearUser());

        disptch(
          updateUser({
            id: selectedUser._id,
            updatedUser: {
              name: selectedUser.name,
              email: selectedUser.email,
              image: imageUrl,
            },
          })
        );

        toast.success("Signup successful! Redirecting to login...", {
          position: "top-center",
          autoClose: 5000,
          onClose: () => {
            handleModalClose();
          },
        });
      }
    } catch (error) {
      // setLaoding(false)
      alert(error.message);
      toast.error(error.code.split("/")[1].split("-").join(" "));
    }

    handleModalClose();
  };
  const handleImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setImage(file);
      const imageUrl = URL.createObjectURL(file);
      setSelectedUser((prevState) => ({
        ...prevState,
        image: imageUrl,
      }));
    }
  };
  //CREATE USER

  const createInputChange = (e) => {
    //alert("hgh")
    const { name, value } = e.target;
    //  alert(`Input Change - Name: ${name}, Value: ${value}`);
    switch (name) {
      case "createname":
        setCreatename(value);
        break;
      case "createemail":
        setCreateEmail(value);
        break;
      case "createPass":
        setCreatepassword(value);
        break;
      default:
        break;
    }
  };
  const createImageChang = (event) => {
    const file = event.target.files[0];
    if (file) {
      setCreateImage(file);
      const imageUrl = URL.createObjectURL(file);
      setCreatePreview(imageUrl);
    }
  };
  const handleSearch = async (e) => {
    setSearchQuery(e.target.value);
    //   const  searchvalue=""

    const searchvalue = searchQuery;
    if (searchQuery !== "") disptch(filterUser({ searchTerm: searchvalue }));
  };

  const handleCreate = () => {
    setcreateModal(true);
  };

  const handleCloseModal = () => {
    setcreateModal(false);
  };
  const handleCreateUser = async (e) => {
    e.preventDefault();
    toast.dismiss();
    if (
      !createname.trim() ||
      !createEmail.trim() ||
      !createPass.trim() ||
      !createImage
    ) {
      toast.error("All fields Required");
      return;
    }

    const nameregex = /^[A-Za-z ]+$/;
    const emailregex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const passwordregex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6}$/;

    if (
      !nameregex.test(createname) ||
      !emailregex.test(createEmail) ||
      !passwordregex.test(createPass)
    ) {
      toast.error("Validation failed");
      return;
    }

    const imageUrl = await uploadimage(createImage);
    const userData = {
      name: createname,
      email: createEmail,
      password: createPass,
      image: imageUrl,
    };
    try {
      const response = await axios.post(
        "http://localhost:3000/admin/createUser",
        userData,
        {
          withCredentials: true, // Allow sending cookies
        }
      );
      if (response.status === 201) {
        //console.log( response.data.user)
        const userdetails = response.data.user;

        if (userdetails && Object.keys(userdetails).length > 0) {
          disptch(listUser(userdetails));
        } else {
          console.error("User details are empty or invalid");
        }
        // toast.success("Signup successfully! ", {
        //   position: "top-center",
        //   autoClose: 1000,
        //   onClose:handleCloseModal
        // });

        setCreatename(null);
        setCreateEmail(null);
        setCreatepassword(null);
        setCreateImage(null);
        setCreatePreview(" https://via.placeholder.com/150");
      }
    } catch (error) {
      if (error.response && error.response.data.error) {
        const errorMessage = error.response.data.error;

        if (errorMessage.includes("Email is already in use")) {
          toast.error(
            "This email is already registered. Please try a different email."
          );
        } else {
          toast.error(errorMessage);
        }
      } else {
        toast.error("An error occurred. Please try again.");
      }
    }
  };
  return (
    <div>
      {/* Header Section */}
      <header className="header">
        <div className="logo">User Profile</div>
        <nav>
          <button className="login-logout-button" onClick={handleLoginLogout}>
            Logout
          </button>
        </nav>
      </header>

      {/* User Table Section */}
      <section className="user-table-section">
        <h1>User Data</h1>
        <div className="table-header">
          <div className="search-container">
            <input
              type="text"
              placeholder="Search users..."
              value={searchQuery}
              onChange={handleSearch}
              className="search-input"
            />
          </div>

          {/* Create or Plus Button */}
          <button className="create-button" onClick={handleCreate}>
            <i className="fas fa-plus"></i> Create
          </button>
        </div>

        <table className="user-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Email</th>
              <th>Actions</th>
            </tr>
          </thead>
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
            style={{
              top: "50%",
              textAlign: "center",
              zIndex: 9999,
              width: "fit-content",
              left: "50%",
              transform: "translate(-50%, -50%)",
            }}
          />
          <tbody>
            {adminusers.length > 0 ? (
              adminusers.map((user, index) => (
                <tr key={user._id}>
                  <td>
                    <img
                      src={user.image}
                      style={{ height: "50px", width: "50px" }}
                    />
                  </td>
                  <td> {user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    {/* Edit and Delete Icons */}
                    <i
                      className="fas fa-edit edit-icon"
                      onClick={() => handleEdit(user)}
                      title="Edit"
                    ></i>
                    <i
                      className="fas fa-trash delete-icon"
                      onClick={() => handleDelete(user._id)}
                      title="Delete"
                    ></i>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={4}
                  style={{
                    textAlign: "center",
                    color: "red",
                    fontSize: "20px",
                  }}
                >
                  No user found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      {selectedUser && (
        <Modal
          show={showModal}
          onHide={handleModalClose}
          centered
          className="custom-modal"
        >
          <Modal.Header closeButton>
            <Modal.Title className="fw-bold">Edit User</Modal.Title>
          </Modal.Header>
          <Modal.Body>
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
            <Form>
              <Form.Group controlId="formUserName" className="mb-3">
                <Form.Label className="fw-semibold">Name</Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={selectedUser.name}
                  onChange={handleInputChange}
                  className="shadow-sm"
                  placeholder="Enter name"
                />
              </Form.Group>
              <Form.Group controlId="formUserEmail" className="mb-3">
                <Form.Label className="fw-semibold">Email</Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  value={selectedUser.email}
                  onChange={handleInputChange}
                  className="shadow-sm"
                  placeholder="Enter email"
                />
              </Form.Group>

              <Form.Group controlId="formUserImage" className="mb-3">
                <Form.Label className="fw-semibold">Image</Form.Label>
                <div>
                  {/* Preview the image */}
                  {selectedUser.image && (
                    <img
                      src={selectedUser.image}
                      alt="User Preview"
                      className="img-fluid mb-2"
                      style={{ maxWidth: "100px", height: "auto" }}
                    />
                  )}
                  {/* File input for image */}
                  <Form.Control
                    type="file"
                    name="image"
                    onChange={handleImageChange}
                    className="shadow-sm"
                  />
                </div>
              </Form.Group>
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={handleModalClose}
              className="btn-rounded"
            >
              Close
            </Button>
            <Button
              variant="primary"
              onClick={handleSaveChanges}
              className="btn-rounded"
            >
              Save Changes
            </Button>
          </Modal.Footer>
        </Modal>
      )}
      {createModal && (
        <Modal
          show={createModal}
          onHide={handleCloseModal}
          centered
          className="custom-modal"
        >
          <Modal.Header closeButton>
            <Modal.Title className="fw-bold">Create User</Modal.Title>
          </Modal.Header>
          <Modal.Body>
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
            <Form>
              <Form.Group controlId="formUserImage" className="mb-3">
                <Form.Label className="fw-semibold">Image</Form.Label>
                <div>
                  {/* Preview the image */}

                  <img
                    src={createPreview}
                    alt="User Preview"
                    className="img-fluid mb-2"
                    style={{ maxWidth: "100px", height: "auto" }}
                  />

                  {/* File input for image */}
                  <Form.Control
                    type="file"
                    name="image"
                    onChange={createImageChang}
                    className="shadow-sm"
                  />
                </div>
              </Form.Group>
              <Form.Group controlId="formUserName" className="mb-3">
                <Form.Label className="fw-semibold">Name</Form.Label>
                <Form.Control
                  type="text"
                  name="createname"
                  value={createname || ""}
                  onChange={createInputChange}
                  className="shadow-sm"
                  placeholder="Enter name"
                />
              </Form.Group>
              <Form.Group controlId="formUserEmail" className="mb-3">
                <Form.Label className="fw-semibold">Email</Form.Label>
                <Form.Control
                  type="email"
                  name="createemail"
                  value={createEmail || ""}
                  onChange={createInputChange}
                  className="shadow-sm"
                  placeholder="Enter email"
                />
              </Form.Group>
              <Form.Group controlId="formPassword" className="mb-3">
                <Form.Label className="fw-semibold">Password</Form.Label>
                <Form.Control
                  type="text"
                  name="createPass"
                  value={createPass || ""}
                  onChange={createInputChange}
                  className="shadow-sm"
                  placeholder="Enter password"
                />
              </Form.Group>
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={handleCloseModal}
              className="btn-rounded"
            >
              Close
            </Button>
            <Button
              variant="primary"
              onClick={handleCreateUser}
              className="btn-rounded"
            >
              Save Changes
            </Button>
          </Modal.Footer>
        </Modal>
      )}

      {/* create usr form */}
    </div>
  );
};

export default HomePage;
