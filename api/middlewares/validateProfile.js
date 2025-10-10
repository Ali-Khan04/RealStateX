import mongoose from "mongoose";

export const validateUserId = (req, res, next) => {
  const { userId } = req.params;

  if (!userId) {
    return res.status(400).json({
      success: false,
      message: "User ID is required",
    });
  }

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid user ID format",
    });
  }

  next();
};

export const validateAvatar = (req, res, next) => {
  const { avatar } = req.body;

  if (!avatar || typeof avatar !== "string") {
    return res.status(400).json({
      success: false,
      message: "Invalid image format",
    });
  }

  if (!avatar.startsWith("data:image/")) {
    return res.status(400).json({
      success: false,
      message: "Invalid image format - must be base64 data URL",
    });
  }

  const base64Size = (avatar.length * 3) / 4;
  const maxSize = 5 * 1024 * 1024;

  if (base64Size > maxSize) {
    return res.status(400).json({
      success: false,
      message: "Image size too large. Maximum 5MB allowed",
    });
  }

  next();
};

export const validateProfileUpdate = (req, res, next) => {
  const allowedFields = ["username", "email", "phone", "bio"];
  const updateData = {};
  let hasValidField = false;

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updateData[field] = req.body[field];
      hasValidField = true;
    }
  });

  if (!hasValidField) {
    return res.status(400).json({
      success: false,
      message: "No valid fields provided for update",
    });
  }

  if (updateData.username && updateData.username.length < 3) {
    return res.status(400).json({
      success: false,
      message: "Username must be at least 3 characters long",
    });
  }

  if (updateData.username && updateData.username.length > 30) {
    return res.status(400).json({
      success: false,
      message: "Username cannot exceed 30 characters",
    });
  }

  if (updateData.email && !/.+@.+\..+/.test(updateData.email)) {
    return res.status(400).json({
      success: false,
      message: "Please enter a valid email address",
    });
  }

  if (updateData.bio && updateData.bio.length > 300) {
    return res.status(400).json({
      success: false,
      message: "Bio cannot exceed 300 characters",
    });
  }

  req.validatedData = updateData;
  next();
};

export const checkUserOwnership = (req, res, next) => {
  const { userId } = req.params;

  if (req.userId && req.userId !== userId) {
    return res.status(403).json({
      success: false,
      message: "Forbidden: You can only modify your own account",
    });
  }

  next();
};
