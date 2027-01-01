import bookingModel from "../models/bookingModel.js";

// @desc    Mark a Booking as read
// @route   PATCH /api/Booking/:id/read
export const markBookingAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    const updatedBooking = await bookingModel.findByIdAndUpdate(
      id,
      { isRead: true },
      { new: true },
    );

    if (!updatedBooking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: updatedBooking,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update read status",
      error: error.message,
    });
  }
};

// @desc    Get all Bookings (sorted newest first)
// @route   GET /api/Booking
export const getAllBooking = async (req, res) => {
  try {
    const bookings = await bookingModel.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error while fetching Bookings",
    });
  }
};

// @desc    Create a new Booking
// @route   POST /pcy/server/booking
export const createBooking = async (req, res) => {
  try {
    const {
      fullName,
      contact,
      checkIn,
      checkOut,
      category,
      unitName,
      unitNumber,
      adults,
      kids,
      notes,
      status,
    } = req.body;

    const newBooking = await bookingModel.create({
      fullName,
      contact,
      checkIn,
      checkOut,
      category,
      unitName,
      unitNumber,
      adults,
      kids,
      notes,
      status,
    });

    return res.status(201).json({
      success: true,
      data: newBooking,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(", "),
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while creating Booking",
    });
  }
};

// @desc    Update Booking (status, unit details, dates, etc.)
// @route   PATCH /pcy/server/booking/:id
export const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const updatedBooking = await bookingModel.findByIdAndUpdate(id, req.body, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!updatedBooking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: updatedBooking,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(", "),
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while updating Booking",
    });
  }
};

// @desc    Delete a Booking
// @route   DELETE /api/Booking/:id
export const deleteBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedBooking = await bookingModel.findByIdAndDelete(id);

    if (!deletedBooking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Booking deleted",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error while deleting Booking",
    });
  }
};
