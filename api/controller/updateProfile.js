import {
  findUserById,
  updateUserAvatar,
  updateUserProfile,
  deleteUserById,
} from "../utils/userService.js";

export const updateAvatar = async (req, res) => {
  try {
    const { userId } = req.params;
    const { avatar } = req.body;

    const user = await findUserById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const savedUser = await updateUserAvatar(userId, avatar);

    res.status(200).json({
      success: true,
      message: "Avatar updated successfully",
      avatarUrl: savedUser.avatar,
      user: {
        _id: savedUser._id,
        username: savedUser.username,
        email: savedUser.email,
        avatar: savedUser.avatar,
        phone: savedUser.phone,
        bio: savedUser.bio,
        authProvider: savedUser.authProvider,
      },
    });
  } catch (err) {
    console.error("Avatar update error:", err);

    if (err.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Validation error: " + err.message,
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error occurred",
      error: err.message,
    });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const updateData = req.validatedData;

    const user = await findUserById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const updatedUser = await updateUserProfile(
      userId,
      updateData,
      user.authProvider
    );

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        _id: updatedUser._id,
        username: updatedUser.username,
        email: updatedUser.email,
        avatar: updatedUser.avatar,
        phone: updatedUser.phone,
        bio: updatedUser.bio,
        authProvider: updatedUser.authProvider,
      },
    });
  } catch (err) {
    console.error("Update user error:", err);

    if (err.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Validation error: " + err.message,
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error occurred",
      error: err.message,
    });
  }
};

export const deleteProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await deleteUserById(userId);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    });

    res.status(200).json({
      success: true,
      message: "User account deleted successfully",
    });
  } catch (error) {
    console.error("Delete profile error:", error);

    res.status(500).json({
      success: false,
      message: "Server error occurred",
      error: error.message,
    });
  }
};
