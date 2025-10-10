const API_BASE_URL = "http://localhost:3000";

export const updateProfile = async (userId, profileData) => {
  const response = await fetch(`${API_BASE_URL}/profile/${userId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(profileData),
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update profile");
  }

  if (!data.success) {
    throw new Error(data.message || "Update failed");
  }

  return data;
};

export const uploadAvatar = async (userId, base64Image) => {
  const response = await fetch(`${API_BASE_URL}/profile/avatar/${userId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ avatar: base64Image }),
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to upload avatar");
  }

  if (!data.success) {
    throw new Error(data.message || "Upload failed");
  }

  return data;
};

export const deleteProfile = async (userId) => {
  const response = await fetch(`${API_BASE_URL}/profile/delete/${userId}`, {
    method: "DELETE",
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to delete account");
  }

  if (!data.success) {
    throw new Error(data.message || "Deletion failed");
  }

  return data;
};

export const compressImage = (file, maxSize = 400, quality = 0.7) => {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("File must be an image"));
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      reject(new Error("File size too large. Maximum 2MB allowed"));
      return;
    }

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    img.onload = () => {
      const ratio = Math.min(maxSize / img.width, maxSize / img.height);
      canvas.width = img.width * ratio;
      canvas.height = img.height * ratio;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const compressedBase64 = canvas.toDataURL("image/jpeg", quality);
      resolve(compressedBase64);
    };

    img.onerror = () => {
      reject(new Error("Failed to load image"));
    };

    img.src = URL.createObjectURL(file);
  });
};
