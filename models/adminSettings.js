// models/AdminSettings.js
import mongoose from "mongoose";

const adminSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "default", unique: true },
    checkInTime: { type: String, default: "14:00" },
    checkOutTime: { type: String, default: "12:00" },
    reminderDays: { type: Number, default: 3 },
    autoMarkInquiryRead: { type: Boolean, default: false },

    // inquiryForm server error default message
    contactName: { type: String, default: "Mac Salik" },
    contactMobile: { type: String, default: "09175552321" },
    contactEmail: { type: String, default: "info@pcybeachresort.com" },
  },
  { timestamps: true },
);

export default mongoose.model("AdminSettings", adminSettingsSchema);
