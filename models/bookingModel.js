import mongoose from "mongoose";

// models/bookingModel.js
const bookingSchema = new mongoose.Schema(
  {
    isRead: {
      type: Boolean,
      default: false,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    contact: {
      type: String,
      required: true,
      trim: true,
      validate: {
        validator: function (value) {
          const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
          const isPhone = /^[+\d\s()-]{7,20}$/.test(value);
          return isEmail || isPhone;
        },
        message: "Please provide a valid email address or phone number.",
      },
    },
    category: {
      type: String,
      enum: ["Room", "Event", "Cottage"],
      default: "Room",
    },
    unitName: {
      type: String,
      trim: true,
      default: "",
    },
    unitNumber: {
      type: String,
      trim: true,
      default: "",
    },
    checkIn: {
      type: Date,
      required: true,
    },
    checkOut: {
      type: Date,
      required: true,
    },
    nights: {
      type: Number,
      min: 0,
      default: 0,
    },
    adults: {
      type: Number,
      required: true,
      min: 1,
    },
    kids: {
      type: Number,
      default: 0,
      min: 0,
    },
    notes: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["inquiry", "reserved", "checkIn", "checkOut", "remove"],
      default: "inquiry",
    },
  },
  { timestamps: true },
);

export default mongoose.model("Booking", bookingSchema);
