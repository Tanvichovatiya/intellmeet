import express from "express";
import passport, { initPassport } from "../config/passport.js";
import config from "../config/index.js";
import * as authController from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { authLimiter } from "../middleware/rateLimiter.js";
import { registerValidator, loginValidator } from "../validators/authValidators.js";

const router = express.Router();
const googleEnabled = initPassport();

router.post("/register", authLimiter, registerValidator, validate, authController.register);
router.post("/login", authLimiter, loginValidator, validate, authController.login);
router.post("/refresh", authLimiter, authController.refresh);
router.post("/logout", protect, authController.logout);
router.get("/me", protect, authController.getMe);

if (googleEnabled) {
  router.get(
    "/google",
    passport.authenticate("google", { scope: ["profile", "email"], session: false })
  );
  router.get(
    "/google/callback",
    passport.authenticate("google", { session: false, failureRedirect: `${config.clientUrl}/login?error=oauth` }),
    authController.googleCallback
  );
}

export default router;
