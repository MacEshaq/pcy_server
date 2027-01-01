import User from "../models/userModel.js";
import AdminSettings from "../models/adminSettings.js";

export const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("Error fetching users:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error while fetching users",
    });
  }
};

export const createUser = async (req, res) => {
  try {
    const { empname, username, usertype, password } = req.body;

    const newUser = await User.register(empname, username, usertype, password);

    const cleanedNewUser = newUser.toObject();
    delete cleanedNewUser.password;

    return res.status(201).json({ user: cleanedNewUser });
  } catch (error) {
    console.log("Signup failed:", error.message);
    return res.status(400).json({ error: error.message });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { username, password } = req.body;

    const { user, token } = await User.login(username, password);

    const cleanedUser = user.toObject();
    delete cleanedUser.password;

    return res.status(200).json({
      success: true,
      user: cleanedUser,
      token,
    });
  } catch (error) {
    console.log("Login failed:", error.message);
    return res.status(401).json({ error: error.message });
  }
};

// ========== ADMIN SETTINGS =======================

// GET /pcy/admin/settings
export async function getResortSettings(req, res) {
  try {
    let settings = await AdminSettings.findOne({ key: "default" });
    if (!settings) {
      settings = await AdminSettings.create({ key: "default" });
    }
    return res.status(200).json(settings);
  } catch (err) {
    console.error("Error loading settings:", err.message);
    return res.status(500).json({ message: "Failed to load settings" });
  }
}

// PUT /pcy/admin/settings
export async function updateResortSettings(req, res) {
  try {
    const {
      checkInTime,
      checkOutTime,
      reminderDays,
      autoMarkInquiryRead,
      contactName,
      contactMobile,
      contactEmail,
    } = req.body;

    const updated = await AdminSettings.findOneAndUpdate(
      { key: "default" },
      {
        checkInTime,
        checkOutTime,
        reminderDays: Number(reminderDays) || 3,
        autoMarkInquiryRead:
          autoMarkInquiryRead === true || autoMarkInquiryRead === "true",
        ...(contactName !== undefined && {
          contactName: String(contactName).trim(),
        }),
        ...(contactMobile !== undefined && {
          contactMobile: String(contactMobile).trim(),
        }),
        ...(contactEmail !== undefined && {
          contactEmail: String(contactEmail).trim(),
        }),
      },
      { returnDocument: "after", upsert: true },
    );

    return res.status(200).json(updated);
  } catch (err) {
    console.error("Error saving settings:", err.message);
    return res.status(500).json({ message: "Failed to save settings" });
  }
}
