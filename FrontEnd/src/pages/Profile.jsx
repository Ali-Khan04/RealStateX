import React, { useState } from "react";
import { useAuth } from "../context/useAuth";
import { FaUser, FaEdit, FaCamera } from "react-icons/fa";
import { useRef } from "react";
import ConfirmModal from "../Components/confirmationModal";

export default function Profile() {
  const { state, dispatch } = useAuth();
  const fileRef = useRef(null);
  const [ui, setUi] = useState({
    imageError: false,
    imageLoaded: false,
    isEditing: false,
    isUploadingAvatar: false,
    isDeleteModalOpen: false,
    isDeleting: false,
    deleteProfileError: null,
  });
  const [formData, setFormData] = useState({
    username: state.user?.username || "",
    email: state.user?.email || "",
    phone: state.user?.phone || "",
    bio: state.user?.bio || "",
    avatar: state.user?.avatar || "",
  });

  const handleUi = (newUi) => {
    setUi((prevState) => ({ ...prevState, ...newUi }));
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(
        `http://localhost:3000/profile/${state.user._id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: formData.username,
            email: formData.email,
            phone: formData.phone,
            bio: formData.bio,
          }),
          credentials: "include",
        }
      );
      const data = await response.json();
      if (response.ok && data.success) {
        dispatch({ type: "UPDATE_USER", payload: data.user });
        dispatch({
          type: "setMessage",
          payload: { type: "success", text: "User info Updated!" },
        });
        handleUi({ isEditing: false });
      } else {
        dispatch({
          type: "setMessage",
          payload: {
            type: "error",
            text: data.message || "Failed to update profile",
          },
        });
      }
    } catch (error) {
      dispatch({
        type: "setMessage",
        payload: { type: "error", text: "Network Error , Try Refreshing!" },
      });
      console.error("Error updating profile:", error);
    }
  };

  const handleCancel = () => {
    setFormData({
      username: state.user?.username || "",
      email: state.user?.email || "",
      phone: state.user?.phone || "",
      bio: state.user?.bio || "",
      avatar: state.user?.avatar || "",
    });
    handleUi({ isEditing: false });
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      dispatch({
        type: "setMessage",
        payload: {
          type: "error",
          text: "File size too large. Please choose a file under 2MB.",
        },
      });
      return;
    }

    if (!file.type.startsWith("image/")) {
      dispatch({
        type: "setMessage",
        payload: {
          type: "error",
          text: "Please select a valid image file.",
        },
      });
      return;
    }

    if (!state.user?._id) {
      dispatch({
        type: "setMessage",
        payload: {
          type: "error",
          text: "User session error. Please try logging in again.",
        },
      });
      console.error("User ID not found");
      return;
    }

    handleUi({ isUploadingAvatar: true });

    const uploadAvatar = async (base64Image) => {
      try {
        const response = await fetch(
          `http://localhost:3000/profile/avatar/${state.user._id}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ avatar: base64Image }),
            credentials: "include",
          }
        );
        const data = await response.json();
        if (response.ok && data.success) {
          setFormData((prev) => ({ ...prev, avatar: base64Image }));
          dispatch({
            type: "UPDATE_USER",
            payload: { ...state.user, avatar: base64Image },
          });
          handleUi({ imageError: false, imageLoaded: false });
        } else {
          console.error("Upload failed:", data);
          dispatch({
            type: "setMessage",
            payload: {
              type: "error",
              text:
                data.message || "Failed to update avatar. Please try again.",
            },
          });
        }
      } catch (err) {
        console.error("Upload failed", err);
        dispatch({
          type: "setMessage",
          payload: {
            type: "error",
            text: "Network error. Please check your connection and try again.",
          },
        });
      } finally {
        handleUi({ isUploadingAvatar: false });
      }
    };

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    img.onload = () => {
      const maxSize = 400;
      const ratio = Math.min(maxSize / img.width, maxSize / img.height);
      canvas.width = img.width * ratio;
      canvas.height = img.height * ratio;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const compressedBase64 = canvas.toDataURL("image/jpeg", 0.7);
      uploadAvatar(compressedBase64);
    };

    img.onerror = () => {
      console.error("Failed to load image for compression");
      dispatch({
        type: "setMessage",
        payload: {
          type: "error",
          text: "Failed to process the image. Please try again.",
        },
      });
      handleUi({ isUploadingAvatar: false });
    };

    img.src = URL.createObjectURL(file);
  };

  const displayAvatar = formData.avatar || state.user?.avatar;

  const handleDeleteProfile = async () => {
    try {
      handleUi({ isDeleting: true, deleteProfileError: null });
      const res = await fetch(
        `http://localhost:3000/profile/delete/${state.user._id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await res.json();

      if (res.ok && data.success) {
        dispatch({ type: "LOGOUT" });
        window.location.href = "/";
      } else {
        handleUi({
          deleteProfileError: data.message || "Failed to delete account.",
        });
      }
    } catch (error) {
      console.error("Error deleting profile:", error);
      handleUi({
        deleteProfileError: "Network error. Please try again later.",
      });
    } finally {
      handleUi({ isDeleting: false });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-4xl mx-auto px-6">
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="bg-gradient-to-r from-slate-400 to-slate-500 h-32"></div>

          <div className="relative px-8 pb-8">
            <div className="relative -mt-16 mb-6">
              <div className="relative inline-block">
                <input
                  type="file"
                  ref={fileRef}
                  hidden
                  accept="image/*"
                  onChange={handleAvatarChange}
                  disabled={ui.isUploadingAvatar}
                />
                {!ui.imageError && displayAvatar ? (
                  <>
                    <img
                      src={displayAvatar}
                      alt="Profile"
                      className={`w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg transition-opacity duration-200 ${
                        ui.imageLoaded ? "opacity-100" : "opacity-0"
                      }`}
                      onError={() => handleUi({ imageError: true })}
                      onLoad={() => handleUi({ imageLoaded: true })}
                      referrerPolicy="no-referrer"
                      crossOrigin="anonymous"
                    />
                    {!ui.imageLoaded && (
                      <div className="absolute inset-0 w-32 h-32 rounded-full bg-slate-400 animate-pulse border-4 border-white"></div>
                    )}
                  </>
                ) : (
                  <div className="w-32 h-32 rounded-full bg-slate-500 flex items-center justify-center border-4 border-white shadow-lg">
                    <FaUser className="text-white text-4xl" />
                  </div>
                )}
                <button
                  onClick={() => {
                    if (!ui.isUploadingAvatar) {
                      fileRef.current.click();
                    }
                  }}
                  disabled={ui.isUploadingAvatar}
                  className={`absolute bottom-2 right-2 ${
                    ui.isUploadingAvatar
                      ? "bg-slate-400 cursor-not-allowed"
                      : "bg-slate-600 hover:bg-slate-700 cursor-pointer"
                  } text-white p-2 rounded-full shadow-md transition-colors duration-200`}
                >
                  <FaCamera
                    className={`text-sm ${
                      ui.isUploadingAvatar ? "animate-pulse" : ""
                    }`}
                  />
                </button>
                {ui.isUploadingAvatar && (
                  <div className="absolute -top-2 -right-2 bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                    Uploading...
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-slate-800 mb-2">
                  {state.user?.username || "Name not set"}
                </h1>
                <p className="text-slate-600">RealEstateX</p>
              </div>

              {!ui.isEditing && (
                <button
                  onClick={() => handleUi({ isEditing: true })}
                  className="flex items-center gap-2 bg-slate-600 hover:bg-slate-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 cursor-pointer"
                >
                  <FaEdit className="text-sm" />
                  Edit Profile
                </button>
              )}
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-slate-700 font-medium mb-2">
                    Full Name
                  </label>
                  {ui.isEditing ? (
                    <input
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleInputChange}
                      className="w-full p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent"
                      placeholder="Enter your full name"
                    />
                  ) : (
                    <div className="p-3 bg-slate-100 rounded-lg text-slate-700">
                      {state.user?.username || "Not provided"}
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-slate-700 font-medium mb-2">
                    Email Address
                    {state.user?.authProvider === "google" && (
                      <span className="text-xs text-blue-600 ml-2">
                        (Google Account)
                      </span>
                    )}
                  </label>
                  {ui.isEditing ? (
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      disabled={state.user?.authProvider === "google"}
                      className={`w-full p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent ${
                        state.user?.authProvider === "google"
                          ? "bg-gray-100 cursor-not-allowed text-gray-500"
                          : ""
                      }`}
                      placeholder={
                        state.user?.authProvider === "google"
                          ? "Email managed by Google"
                          : "Enter your email address"
                      }
                    />
                  ) : (
                    <div className="p-3 bg-slate-100 rounded-lg text-slate-700">
                      {formData.email || "Not provided"}
                      {state.user?.authProvider === "google" && (
                        <span className="text-xs text-blue-600 ml-2">
                          (Google)
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-2">
                    Phone Number
                  </label>
                  {ui.isEditing ? (
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent"
                      placeholder="Enter your phone number"
                    />
                  ) : (
                    <div className="p-3 bg-slate-100 rounded-lg text-slate-700">
                      {formData.phone || "Not provided"}
                    </div>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-slate-700 font-medium mb-2">
                  Bio
                </label>
                {ui.isEditing ? (
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleInputChange}
                    rows="4"
                    className="w-full p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent resize-none"
                    placeholder="Tell us about yourself..."
                  />
                ) : (
                  <div className="p-3 bg-slate-100 rounded-lg text-slate-700 min-h-[100px]">
                    {formData.bio || "No bio provided yet."}
                  </div>
                )}
              </div>

              {ui.isEditing && (
                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-slate-600 hover:bg-slate-700 text-white py-3 rounded-lg font-medium transition-colors duration-200"
                  >
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="flex-1 bg-slate-300 hover:bg-slate-400 text-slate-700 py-3 rounded-lg font-medium transition-colors duration-200"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mt-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-bold text-slate-800 mb-4">
              Account Settings
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <span className="text-slate-700">Change Password</span>
                <button className="text-slate-600 hover:text-slate-800 transition-colors duration-200 cursor-pointer">
                  Update
                </button>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <span className="text-slate-700">Change Email</span>
                <button className="text-slate-600 hover:text-slate-800 transition-colors duration-200 cursor-pointer">
                  Manage
                </button>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <span className="text-slate-700">View Listings</span>
                <button className="text-slate-600 hover:text-slate-800 transition-colors duration-200 cursor-pointer">
                  View
                </button>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <span className="text-red-500">Delete Account</span>
                <button
                  onClick={() => handleUi({ isDeleteModalOpen: true })}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                >
                  Delete
                </button>
              </div>

              <ConfirmModal
                isOpen={ui.isDeleteModalOpen}
                title="Confirm Account Deletion"
                message="Are you sure you want to delete your account? This action is permanent and cannot be undone."
                confirmLabel="Delete"
                cancelLabel="Cancel"
                onConfirm={handleDeleteProfile}
                onCancel={() => handleUi({ isDeleteModalOpen: false })}
                isLoading={ui.isDeleting}
                errorMessage={ui.deleteProfileError}
              />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-bold text-slate-800 mb-4">
              Activity Summary
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Properties Viewed</span>
                <span className="font-medium text-slate-800">PlaceHolder</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Saved Searches</span>
                <span className="font-medium text-slate-800">PlaceHolder</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Favorite Properties</span>
                <span className="font-medium text-slate-800">PlaceHolder</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Messages Sent</span>
                <span className="font-medium text-slate-800">PlaceHolder</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
