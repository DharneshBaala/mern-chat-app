import User from "../models/User.js";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * @desc    Search registered users by full name or username
 * @route   GET /api/users?search=keyword
 * @access  Private
 */
export const searchUsers = async (req, res, next) => {
  try {
    const rawSearch = (req.query.search || "").trim();
    const filter = { _id: { $ne: req.user._id } };

    if (rawSearch) {
      const regex = new RegExp(escapeRegex(rawSearch), "i");
      filter.$or = [{ fullName: regex }, { username: regex }, { email: regex }];
    }

    const users = await User.find(filter)
      .select("-password")
      .sort({ isOnline: -1, fullName: 1 })
      .limit(25);

    res.status(200).json({
      success: true,
      users: users.map((u) => u.toPublicJSON()),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a user's public profile by ID
 * @route   GET /api/users/:id
 * @access  Private
 */
export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      res.status(404);
      throw new Error("User not found.");
    }

    res.status(200).json({
      success: true,
      user: user.toPublicJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update authenticated user's profile
 * @route   PUT /api/users/profile
 * @access  Private
 */
export const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error("User not found.");
    }

    const { fullName, username, bio } = req.body;

    if (fullName !== undefined) {
      if (!fullName.trim() || fullName.trim().length < 2) {
        res.status(400);
        throw new Error("Full name must be at least 2 characters.");
      }
      user.fullName = fullName.trim();
    }

    if (username !== undefined) {
      const normalized = username.trim().toLowerCase();
      if (!/^[a-z0-9_]{3,24}$/.test(normalized)) {
        res.status(400);
        throw new Error(
          "Username must be 3-24 characters using only lowercase letters, numbers, and underscores."
        );
      }
      const taken = await User.findOne({ username: normalized, _id: { $ne: user._id } });
      if (taken) {
        res.status(409);
        throw new Error("This username is already taken.");
      }
      user.username = normalized;
    }

    if (bio !== undefined) {
      user.bio = bio.trim().slice(0, 160);
    }

    if (req.file) {
      user.avatar = `/uploads/avatars/${req.file.filename}`;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: user.toPublicJSON(),
    });
  } catch (error) {
    next(error);
  }
};
