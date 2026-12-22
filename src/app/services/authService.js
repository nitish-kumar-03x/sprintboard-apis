const crypto = require("crypto");
const pool = require("../../shared/config/database");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const {
  isRedisReady,
  setOtp,
  getOtp,
  deleteOtp,
  blacklistToken,
} = require("../../shared/config/redis");
const {
  sendLoginNotification,
  sendOTPEmail,
} = require("../../shared/queues/emailQueue");
const {
  uploadToCloudinary,
  cloudinary,
} = require("../../shared/config/cloudinary");
const CustomError = require("../../shared/utils/CustomError");

const cleanupUploadedFile = (file) => {
  if (file && file.public_id) {
    cloudinary.uploader.destroy(file.public_id, (err) => {
      if (err) console.error("Failed to delete from cloudinary:", err.message);
    });
  }
};

const registerUser = async (data, file) => {
  const { name, email, password, role = "employee", managerCode } = data;

  if (!name || !email || !password) {
    cleanupUploadedFile(file);
    throw new CustomError("All fields are required", 400);
  }

  const allowedRoles = ["employee", "manager"];
  if (!allowedRoles.includes(role)) {
    cleanupUploadedFile(file);
    throw new CustomError("Role must be employee or manager", 400);
  }

  if (role === "manager") {
    if (
      process.env.ALLOW_MANAGER_SIGNUP === "false" ||
      (process.env.NODE_ENV === "production" &&
        process.env.ALLOW_MANAGER_SIGNUP !== "true" &&
        (!process.env.MANAGER_SIGNUP_CODE ||
          managerCode !== process.env.MANAGER_SIGNUP_CODE))
    ) {
      cleanupUploadedFile(file);
      throw new CustomError("Manager self-registration is restricted", 403);
    }

    if (
      process.env.MANAGER_SIGNUP_CODE &&
      managerCode !== process.env.MANAGER_SIGNUP_CODE
    ) {
      cleanupUploadedFile(file);
      throw new CustomError("Invalid manager registration code", 403);
    }
  }

  const normalizedEmail = email.toLowerCase();

  const [existingUserRows] = await pool.query(
    "SELECT * FROM Users WHERE email = ?",
    [normalizedEmail],
  );

  if (existingUserRows.length > 0) {
    cleanupUploadedFile(file);
    throw new CustomError("Email already registered", 400);
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  let imagePath = null;
  if (file) {
    const uploadResult = await uploadToCloudinary(file.buffer, {
      folder: "avatars",
    });
    imagePath = uploadResult.secure_url;
  }

  const [insertResult] = await pool.query(
    "INSERT INTO Users (name, email, password, role, image) VALUES (?, ?, ?, ?, ?)",
    [name, normalizedEmail, hashedPassword, role, imagePath],
  );

  return {
    id: insertResult.insertId,
    name,
    email: normalizedEmail,
    role,
    image: imagePath,
  };
};

const loginUser = async (data) => {
  const { email, password } = data;

  if (!email || !password) {
    throw new CustomError("All fields are required", 400);
  }

  const normalizedEmail = email.toLowerCase();

  const [rows] = await pool.query("SELECT * FROM Users WHERE email = ?", [
    normalizedEmail,
  ]);
  const foundUser = rows[0];

  if (!foundUser) {
    throw new CustomError("User Not Found", 400);
  }

  const isPasswordMatched = await bcrypt.compare(password, foundUser.password);

  if (!isPasswordMatched) {
    throw new CustomError("Email or Password is Incorrect", 400);
  }

  const payload = {
    id: foundUser.id,
    email: foundUser.email,
    role: foundUser.role,
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: "1d",
    jwtid: crypto.randomUUID(), // Guaranteed unique identifier per session
  });

  // Background task, no need to wait
  sendLoginNotification(foundUser.email, foundUser.name).catch((err) =>
    console.error("Login notification failed:", err.message),
  );

  return {
    token,
    id: foundUser.id,
    name: foundUser.name,
    email: foundUser.email,
    role: foundUser.role,
    avatar: foundUser.image,
  };
};

const forgotPassword = async (email) => {
  if (!email) throw new CustomError("Email is required", 400);
  if (!isRedisReady()) {
    throw new CustomError(
      "Password reset service is temporarily unavailable. Please try again later.",
      503,
    );
  }
  const normalizedEmail = email.toLowerCase();

  const [rows] = await pool.query("SELECT * FROM Users WHERE email = ?", [
    normalizedEmail,
  ]);
  const user = rows[0];
  if (!user) throw new CustomError("User not found", 404);

  const otp = Math.floor(100000 + Math.random() * 900000).toString(); // 6 digit OTP
  const hashedOtp = await bcrypt.hash(otp, 10);

  // Store hashed OTP in Redis, expiring in 15 mins (900 seconds)
  await setOtp(normalizedEmail, hashedOtp, 900);

  await sendOTPEmail(user.email, user.name, otp);

  return { message: "OTP sent to email" };
};

const resetPassword = async (email, otp, newPassword) => {
  if (!email || !otp || !newPassword) {
    throw new CustomError("email, otp, and newPassword are required", 400);
  }
  if (!isRedisReady()) {
    throw new CustomError(
      "Password reset service is temporarily unavailable. Please try again later.",
      503,
    );
  }

  const normalizedEmail = email.toLowerCase();
  const [rows] = await pool.query("SELECT * FROM Users WHERE email = ?", [
    normalizedEmail,
  ]);
  const user = rows[0];
  if (!user) throw new CustomError("User not found", 404);

  const storedHashedOtp = await getOtp(normalizedEmail);
  if (!storedHashedOtp) {
    throw new CustomError(
      "OTP session expired or not found. Please request a new one.",
      400,
    );
  }

  // Verify OTP
  const isOtpMatched = await bcrypt.compare(otp.toString(), storedHashedOtp);
  if (!isOtpMatched) {
    throw new CustomError("Invalid OTP", 400);
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await pool.query("UPDATE Users SET password = ? WHERE id = ?", [
    hashedPassword,
    user.id,
  ]);

  // Remove the OTP from Redis once used
  await deleteOtp(normalizedEmail);

  return { message: "Password updated successfully" };
};

const logoutUser = async (token) => {
  if (!token) {
    throw new CustomError("Please log in first", 400);
  }

  const decoded = jwt.decode(token);
  if (!decoded || !decoded.exp) {
    return { message: "Logged out successfully" };
  }

  const now = Math.floor(Date.now() / 1000);
  const remainingTime = decoded.exp - now;

  if (remainingTime > 0) {
    const key = decoded.jti || token;
    await blacklistToken(key, remainingTime);
  }

  return { message: "Logged out successfully" };
};

module.exports = {
  forgotPassword,
  resetPassword,
  registerUser,
  loginUser,
  logoutUser,
  cleanupUploadedFile,
};
