import { useState } from "react";
import { useAuth } from "../context/useAuth";
import {
  updateProfile as updateProfileService,
  uploadAvatar as uploadAvatarService,
  deleteProfile as deleteProfileService,
  compressImage,
} from "../services/profileService";

export const useProfile = () => {
  const { state, dispatch } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const updateProfile = async (profileData) => {
    try {
      setLoading(true);
      setError(null);

      const data = await updateProfileService(state.user._id, profileData);

      dispatch({ type: "UPDATE_USER", payload: data.user });
      dispatch({
        type: "setMessage",
        payload: { type: "success", text: "Profile updated successfully!" },
      });

      return { success: true, data };
    } catch (err) {
      const errorMessage = err.message || "Failed to update profile";
      setError(errorMessage);

      dispatch({
        type: "setMessage",
        payload: { type: "error", text: errorMessage },
      });

      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const uploadAvatar = async (file) => {
    try {
      setLoading(true);
      setError(null);

      const base64Image = await compressImage(file);
      const data = await uploadAvatarService(state.user._id, base64Image);

      dispatch({
        type: "UPDATE_USER",
        payload: { ...state.user, avatar: base64Image },
      });

      dispatch({
        type: "setMessage",
        payload: { type: "success", text: "Avatar updated successfully!" },
      });

      return { success: true, data, avatar: base64Image };
    } catch (err) {
      const errorMessage = err.message || "Failed to upload avatar";
      setError(errorMessage);

      dispatch({
        type: "setMessage",
        payload: { type: "error", text: errorMessage },
      });

      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const deleteAccount = async () => {
    try {
      setLoading(true);
      setError(null);

      await deleteProfileService(state.user._id);

      dispatch({ type: "LOGOUT" });
      window.location.href = "/";

      return { success: true };
    } catch (err) {
      const errorMessage = err.message || "Failed to delete account";
      setError(errorMessage);

      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  return {
    updateProfile,
    uploadAvatar,
    deleteAccount,
    loading,
    error,
  };
};
