import express from "express";
import bcrypt from "bcrypt";
import { randomInt } from "node:crypto";
import { z } from "zod";
import { rateLimit } from "express-rate-limit";
import prisma from "../config/prisma.js";
import { sendOTP } from "../utils/email.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import {
  generateToken,
  setAuthCookie,
  clearAuthCookie,
} from "../utils/auth.js";

import { createAuditLog } from "../utils/audit.js";

const router = express.Router();

const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many registration attempts. Try again later.",
  },
});

// Registration validation
const registerSchema = z
  .object({
    full_name: z.string().trim().min(2).max(150),

    email: z.string().trim().email(),

    password: z
      .string()
      .min(8, "Password must contain at least 8 characters")
      .max(72, "Password is too long")
      .regex(/[A-Za-z]/, "Password must contain a letter")
      .regex(/[0-9]/, "Password must contain a number")
      .refine(
        (value) => Buffer.byteLength(value, "utf8") <= 72,
        "Password must not exceed 72 bytes",
      ),

    phone: z.string().trim().max(20).optional(),

    appointment_preferences: z
      .enum(["BOTH", "ONLINE", "IN_PERSON"])
      .default("BOTH"),
  })
  .strict();

// Register patient
router.post("/register", registerLimiter, async (req, res) => {
  try {
    // Validate request
    const validation = registerSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration details.",
        errors: validation.error.issues.map((issue) => issue.message),
      });
    }

    const { full_name, password, phone, appointment_preferences } =
      validation.data;

    const email = validation.data.email.toLowerCase();

    const existingUser = await prisma.users.findFirst({
      where: {
        email: {
          equals: email,
          mode: "insensitive",
        },
      },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Generate six-digit OTP
    const otp = randomInt(100000, 1000000).toString();

    // Hash OTP
    const otpHash = await bcrypt.hash(otp, 10);

    // OTP expires after 10 minutes
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // Create patient and OTP record
    const user = await prisma.users.create({
      data: {
        full_name,
        email,
        password_hash: passwordHash,
        phone: phone || null,
        appointment_preferences,
        role: "PATIENT",
        email_verified: false,

        email_verifications: {
          create: {
            otp_hash: otpHash,
            expires_at: expiresAt,
          },
        },
      },

      select: {
        id: true,
        email: true,
        full_name: true,
      },
    });

    // Send verification email
    try {
      await sendOTP(email, otp);
    } catch (emailError) {
      console.error("OTP email failed:", emailError);

      return res.status(503).json({
        success: false,
        message:
          "Account created, but the verification email could not be sent. Please request a new OTP.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Registration successful. Please verify your email.",
      user,
    });
  } catch (error) {
    console.error("Registration error:", error);

    if (error.code === "P2002" || error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Registration failed. Please try again.",
    });
  }
});

// OTP verification validation
const verifyOTPSchema = z
  .object({
    email: z.string().trim().email(),
    otp: z.string().regex(/^\d{6}$/, "OTP must contain 6 digits"),
  })
  .strict();

// OTP verification rate limiting
const verifyOTPLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many verification attempts. Try again later.",
  },
});

// Verify patient email
router.post("/verify-email", verifyOTPLimiter, async (req, res) => {
  try {
    const validation = verifyOTPSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or OTP format.",
      });
    }

    const email = validation.data.email.toLowerCase();
    const { otp } = validation.data;

    const user = await prisma.users.findFirst({
      where: {
        email: {
          equals: email,
          mode: "insensitive",
        },
      },
    });

    if (!user || user.account_status !== "ACTIVE") {
      return res.status(400).json({
        success: false,
        message: "Unable to verify this account.",
      });
    }

    if (user.email_verified) {
      return res.status(400).json({
        success: false,
        message: "Email is already verified.",
      });
    }

    const verification = await prisma.email_verifications.findUnique({
      where: {
        user_id: user.id,
      },
    });

    if (!verification || verification.expires_at <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new OTP.",
      });
    }
    const attempt = await prisma.email_verifications.updateMany({
      where: {
        id: verification.id,
        otp_hash: verification.otp_hash,
        attempts: { lt: 5 },
        expires_at: { gt: new Date() },
      },
      data: {
        attempts: {
          increment: 1,
        },
      },
    });

    if (attempt.count === 0) {
      return res.status(429).json({
        success: false,
        message: "OTP expired or maximum attempts reached. Request a new OTP.",
      });
    }

    // Compare submitted OTP with stored hash
    const validOTP = await bcrypt.compare(otp, verification.otp_hash);

    if (!validOTP) {
      return res.status(400).json({
        success: false,
        message: "Incorrect OTP.",
      });
    }

    const verified = await prisma.$transaction(async (tx) => {
      const consumed = await tx.email_verifications.deleteMany({
        where: {
          id: verification.id,
          otp_hash: verification.otp_hash,
          expires_at: { gt: new Date() },
        },
      });

      if (consumed.count === 0) {
        return false;
      }

      await tx.users.update({
        where: {
          id: user.id,
        },
        data: {
          email_verified: true,
          updated_at: new Date(),
        },
      });

      return true;
    });

    if (!verified) {
      return res.status(400).json({
        success: false,
        message: "OTP is no longer valid.",
      });
    }

    return res.json({
      success: true,
      message: "Email verified successfully.",
    });
  } catch (error) {
    console.error("Email verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Email verification failed.",
    });
  }
});

// Resend OTP validation
const resendOTPSchema = z
  .object({
    email: z.string().trim().email(),
  })
  .strict();

const resendOTPLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many OTP requests. Try again later.",
  },
});

// Resend registration OTP
router.post("/resend-otp", resendOTPLimiter, async (req, res) => {
  try {
    const validation = resendOTPSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid email address.",
      });
    }

    const email = validation.data.email.toLowerCase();

    const user = await prisma.users.findFirst({
      where: {
        email: {
          equals: email,
          mode: "insensitive",
        },
      },
    });

    if (!user || user.email_verified || user.account_status !== "ACTIVE") {
      return res.json({
        success: true,
        message: "If verification is required, a new OTP will be sent.",
      });
    }

    // Generate new OTP
    const otp = randomInt(100000, 1000000).toString();
    const otpHash = await bcrypt.hash(otp, 10);

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.email_verifications.upsert({
      where: {
        user_id: user.id,
      },
      update: {
        otp_hash: otpHash,
        expires_at: expiresAt,
        attempts: 0,
        created_at: new Date(),
      },
      create: {
        user_id: user.id,
        otp_hash: otpHash,
        expires_at: expiresAt,
      },
    });

    await sendOTP(email, otp);

    return res.json({
      success: true,
      message: "If verification is required, a new OTP will be sent.",
    });
  } catch (error) {
    console.error("Resend OTP error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to process OTP request.",
    });
  }
});

// Login validation
const loginSchema = z
  .object({
    email: z.string().trim().email(),
    password: z
      .string()
      .min(1)
      .max(72)
      .refine(
        (value) => Buffer.byteLength(value, "utf8") <= 72,
        "Password is too long",
      ),
  })
  .strict();

// Login rate limiting
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Try again later.",
  },
});

// Login
router.post("/login", loginLimiter, async (req, res) => {
  try {
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password format.",
      });
    }

    const email = validation.data.email.toLowerCase();
    const { password } = validation.data;

    // Find user
    const user = await prisma.users.findFirst({
      where: {
        email: {
          equals: email,
          mode: "insensitive",
        },
      },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Verify password
    const validPassword = await bcrypt.compare(password, user.password_hash);

    if (!validPassword) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Check account status
    if (user.account_status !== "ACTIVE") {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive or suspended.",
      });
    }

    // Check email verification
    if (!user.email_verified) {
      return res.status(403).json({
        success: false,
        code: "EMAIL_NOT_VERIFIED",
        message: "Please verify your email before logging in.",
      });
    }

    // Generate JWT
    const token = generateToken(user.id, user.password_hash);

    await createAuditLog({
      actorId: user.id,
      clinicId: user.clinic_id,
      action: "LOGIN",
      entityType: "USER",
      entityId: user.id,
    });

    setAuthCookie(res, token);

    return res.json({
      success: true,
      message: "Login successful.",
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        clinic_id: user.clinic_id,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed. Please try again.",
    });
  }
});

router.get("/me", authenticate, (req, res) => {
  return res.json({
    success: true,
    user: req.user,
  });
});

// Logout
router.post("/logout", (req, res) => {
  clearAuthCookie(res);

  return res.json({
    success: true,
    message: "Logged out successfully.",
  });
});

router.get(
  "/admin-check",
  authenticate,
  authorize("SUPER_ADMIN"),
  (req, res) => {
    res.json({
      success: true,
      message: "Super administrator access granted.",
    });
  },
);

// Forgot password validation
const forgotPasswordSchema = z
  .object({
    email: z.string().trim().email(),
  })
  .strict();

// Request password reset OTP
router.post("/forgot-password", resendOTPLimiter, async (req, res) => {
  try {
    const validation = forgotPasswordSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid email address.",
      });
    }

    const email = validation.data.email.toLowerCase();

    const response = {
      success: true,
      message:
        "If an eligible account exists, a password reset code will be sent.",
    };

    const user = await prisma.users.findFirst({
      where: {
        email: {
          equals: email,
          mode: "insensitive",
        },
      },
    });

    if (!user || !user.email_verified || user.account_status !== "ACTIVE") {
      return res.json(response);
    }

    // Generate password reset OTP
    const otp = randomInt(100000, 1000000).toString();
    const otpHash = await bcrypt.hash(`reset:${otp}`, 10);

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.email_verifications.upsert({
      where: {
        user_id: user.id,
      },
      update: {
        otp_hash: otpHash,
        expires_at: expiresAt,
        attempts: 0,
        created_at: new Date(),
      },
      create: {
        user_id: user.id,
        otp_hash: otpHash,
        expires_at: expiresAt,
      },
    });

    try {
      await sendOTP(email, otp, "reset");
    } catch (error) {
      console.error("Password reset email failed:", error.message);
    }

    return res.json(response);
  } catch (error) {
    console.error("Forgot password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process password reset request.",
    });
  }
});

// Password reset validation
const resetPasswordSchema = z
  .object({
    email: z.string().trim().email(),

    otp: z.string().regex(/^\d{6}$/),

    password: registerSchema.shape.password,
  })
  .strict();

// Reset password
router.post("/reset-password", verifyOTPLimiter, async (req, res) => {
  try {
    const validation = resetPasswordSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: validation.error.issues[0].message,
      });
    }

    const email = validation.data.email.toLowerCase();
    const { otp, password } = validation.data;

    const user = await prisma.users.findFirst({
      where: {
        email: {
          equals: email,
          mode: "insensitive",
        },
      },
    });

    if (!user || !user.email_verified || user.account_status !== "ACTIVE") {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired password reset code.",
      });
    }

    const verification = await prisma.email_verifications.findUnique({
      where: {
        user_id: user.id,
      },
    });

    if (!verification || verification.expires_at <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired password reset code.",
      });
    }

    // Reserve an OTP attempt
    const attempt = await prisma.email_verifications.updateMany({
      where: {
        id: verification.id,
        otp_hash: verification.otp_hash,
        expires_at: { gt: new Date() },
        attempts: { lt: 5 },
      },
      data: {
        attempts: {
          increment: 1,
        },
      },
    });

    if (attempt.count === 0) {
      return res.status(429).json({
        success: false,
        message: "OTP expired or maximum attempts reached. Request a new code.",
      });
    }

    // Verify password reset OTP
    const validOTP = await bcrypt.compare(
      `reset:${otp}`,
      verification.otp_hash,
    );

    if (!validOTP) {
      return res.status(400).json({
        success: false,
        message: "Incorrect OTP.",
      });
    }

    // Hash the new password
    const passwordHash = await bcrypt.hash(password, 10);

    const resetSuccessful = await prisma.$transaction(async (tx) => {
      const consumed = await tx.email_verifications.deleteMany({
        where: {
          id: verification.id,
          otp_hash: verification.otp_hash,
          expires_at: { gt: new Date() },
        },
      });

      if (consumed.count === 0) {
        return false;
      }

      const updated = await tx.users.updateMany({
        where: {
          id: user.id,
          account_status: "ACTIVE",
          email_verified: true,
        },
        data: {
          password_hash: passwordHash,
          updated_at: new Date(),
        },
      });

      return updated.count === 1;
    });

    if (!resetSuccessful) {
      return res.status(400).json({
        success: false,
        message: "Unable to reset password. Request a new code.",
      });
    }

    clearAuthCookie(res);

    return res.json({
      success: true,
      message: "Password reset successfully. Please log in.",
    });
  } catch (error) {
    console.error("Password reset error:", error);

    return res.status(500).json({
      success: false,
      message: "Password reset failed.",
    });
  }
});

export default router;
