import React, { useState, useRef } from "react";
import { useAuth } from "../context/useAuth";
import { useProfile } from "../hooks/useProfile";
import { FaUser, FaEdit, FaCamera } from "react-icons/fa";
import ConfirmModal from "../Components/confirmationModal";

export default function Profile() {
  const { state } = useAuth();
  const { updateProfile, uploadAvatar, deleteAccount, loading } = useProfile();
  const fileRef = useRef(null);

  const [ui, setUi] = useState({
    imageError: false,
    imageLoaded: false,
    isEditing: false,
    isDeleteModalOpen: false,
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

    const result = await updateProfile({
      username: formData.username,
      email: formData.email,
      phone: formData.phone,
      bio: formData.bio,
    });

    if (result.success) {
      handleUi({ isEditing: false });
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

    const result = await uploadAvatar(file);

    if (result.success) {
      setFormData((prev) => ({ ...prev, avatar: result.avatar }));
      handleUi({ imageError: false, imageLoaded: false });
    }
  };

  const handleDeleteProfile = async () => {
    const result = await deleteAccount();

    if (!result.success) {
      handleUi({ deleteProfileError: result.error });
    }
  };

  const displayAvatar = formData.avatar || state.user?.avatar;

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-4xl mx-auto px-6">
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="bg-gradient-to-r from-slate-400 to-slate-500 h-32"></div>

          <div className="relative px-8 pb-8">
            {/* Avatar Section */}
            <div className="relative -mt-16 mb-6">
              <div className="relative inline-block">
                <input
                  type="file"
                  ref={fileRef}
                  hidden
                  accept="image/*"
                  onChange={handleAvatarChange}
                  disabled={loading}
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
                    if (!loading) {
                      fileRef.current.click();
                    }
                  }}
                  disabled={loading}
                  className={`absolute bottom-2 right-2 ${
                    loading
                      ? "bg-slate-400 cursor-not-allowed"
                      : "bg-slate-600 hover:bg-slate-700 cursor-pointer"
                  } text-white p-2 rounded-full shadow-md transition-colors duration-200`}
                >
                  <FaCamera
                    className={`text-sm ${loading ? "animate-pulse" : ""}`}
                  />
                </button>
                {loading && (
                  <div className="absolute -top-2 -right-2 bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                    Uploading...
                  </div>
                )}
              </div>
            </div>

            {/* Header */}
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

            {/* Form */}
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
                    disabled={loading}
                    className="flex-1 bg-slate-600 hover:bg-slate-700 text-white py-3 rounded-lg font-medium transition-colors duration-200 disabled:bg-slate-400 disabled:cursor-not-allowed"
                  >
                    {loading ? "Saving..." : "Save Changes"}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={loading}
                    className="flex-1 bg-slate-300 hover:bg-slate-400 text-slate-700 py-3 rounded-lg font-medium transition-colors duration-200 disabled:bg-slate-200 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Account Settings & Activity Summary */}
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
                onCancel={() =>
                  handleUi({
                    isDeleteModalOpen: false,
                    deleteProfileError: null,
                  })
                }
                isLoading={loading}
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
