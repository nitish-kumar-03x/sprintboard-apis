const authService = require("../services/authService");
const sendResponse = require("../../shared/utils/responseHandler");
const errorHandler = require("../../shared/utils/errorHandler");

const register = async (req, res) => {
  try {
    const user = await authService.registerUser(req.body, req.file);
    return sendResponse(res, 201, true, "User registered successfully", user);
  } catch (error) {
    return errorHandler(error, res);
  }
};

const login = async (req, res) => {
  try {
    const user = await authService.loginUser(req.body);
    return sendResponse(res, 200, true, "User logged in successfully", user);
  } catch (error) {
    return errorHandler(error, res);
  }
};

const forgotPassword = async (req, res) => {
  try {
    const result = await authService.forgotPassword(req.body.email);
    return sendResponse(res, 200, true, "Password reset email sent", result);
  } catch (error) {
    return errorHandler(error, res);
  }
};

const resetPassword = async (req, res) => {
  try {
    const result = await authService.resetPassword(
      req.body.email,
      req.body.otp,
      req.body.newPassword,
    );
    return sendResponse(res, 200, true, "Password reset successfully", result);
  } catch (error) {
    return errorHandler(error, res);
  }
};

const logout = async (req, res) => {
  try {
    let token = req.token;
    if (!token && req.headers.authorization) {
      const parts = req.headers.authorization.split(" ");
      if (parts.length === 2 && parts[0] === "Bearer") {
        token = parts[1];
      }
    }
    const result = await authService.logoutUser(token);
    return sendResponse(res, 200, true, "User logged out successfully", result);
  } catch (error) {
    return errorHandler(error, res);
  }
};

module.exports = { forgotPassword, resetPassword, register, login, logout };
