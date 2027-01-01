import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import validator from "validator";
import jwt from "jsonwebtoken";

const Schema = mongoose.Schema;

const userSchema = new Schema(
  {
    empname: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    usertype: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
      trim: true,
    },
  },
  { timestamps: true },
);

// INSTANCE METHOD: Generate JWT
userSchema.methods.generateAuthToken = function () {
  return jwt.sign(
    { _id: this._id, usertype: this.usertype },
    process.env.JWT_SECRET,
    { expiresIn: "3d" },
  );
};

// STATIC METHOD: Login user (Generates JWT)
userSchema.statics.login = async function (username, password) {
  if (!username || !password) {
    throw new Error("All fields must be filled.");
  }

  const user = await this.findOne({
    username: username.trim().toLowerCase(),
  }).select("+password");

  if (!user) {
    throw new Error("Incorrect username.");
  }

  if (!user.password) {
    throw new Error("Password not set for this user.");
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error("Incorrect password.");
  }

  const token = user.generateAuthToken();
  return { user, token };
};

// STATIC METHOD: Admin creates a new user (No JWT)
userSchema.statics.register = async function (
  empname,
  username,
  usertype,
  password,
) {
  if (!empname || !username || !usertype || !password) {
    throw new Error("All fields must be filled.");
  }

  if (empname.trim().length < 3) {
    throw new Error("Employee name must be at least 3 characters.");
  }
  if (username.trim().length < 3) {
    throw new Error("Username must be at least 3 characters.");
  }

  const normalizedUsername = username.trim().toLowerCase();
  const normalizedEmpname = empname.trim().toLowerCase();

  const existingUser = await this.findOne({
    $or: [{ username: normalizedUsername }, { empname: normalizedEmpname }],
  });

  if (existingUser) {
    throw new Error(
      existingUser.username === normalizedUsername
        ? "Username is not available."
        : "Employee name is already registered.",
    );
  }

  if (!validator.isLength(password, { min: 6 })) {
    throw new Error("Password must be at least 6 characters long.");
  }

  if (!validator.isStrongPassword(password)) {
    throw new Error(
      "Password is not strong enough. Add at least one uppercase letter, lowercase letter, number, and symbol.",
    );
  }

  const salt = await bcrypt.genSalt(10);
  const hashPW = await bcrypt.hash(password, salt);

  const user = await this.create({
    empname: normalizedEmpname,
    username: normalizedUsername,
    usertype: usertype.trim().toLowerCase(),
    password: hashPW,
  });

  return user;
};

const User = mongoose.model("User", userSchema);
export default User;
