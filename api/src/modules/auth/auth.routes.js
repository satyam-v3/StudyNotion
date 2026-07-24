import { Router } from "express";
import { currentUser, login, logout, refresh, register, resetPassword, resetPasswordToken, sendOtp } from "./auth.controller.js";
import { authMiddleware } from "../../middleware/auth.js";

const router = Router();

router.post("/send-otp", sendOtp);
router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refresh);
router.post("/logout", authMiddleware, logout);
router.get("/currentUser", authMiddleware, currentUser);
router.post("/reset-password-token", resetPasswordToken);
router.post("/reset-password", resetPassword);

export default router;