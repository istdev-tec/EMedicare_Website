import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";
import { passwordVersion } from "../utils/auth.js";
export async function authenticate(req, res, next) {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
  }

  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });

    if (!decoded.sub) {
      throw new Error("Invalid token");
    }
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired session.",
    });
  }

  try {
    const user = await prisma.users.findUnique({
      where: {
        id: decoded.sub,
      },
      select: {
        id: true,
        full_name: true,
        email: true,
        role: true,
        clinic_id: true,
        account_status: true,
        email_verified: true,
        password_hash: true,
      },
    });

    if (!user || user.account_status !== "ACTIVE" || !user.email_verified) {
      return res.status(401).json({
        success: false,
        message: "Account is unavailable.",
      });
    }

    const { password_hash, ...safeUser } = user;

    if (decoded.pv !== passwordVersion(password_hash)) {
      return res.status(401).json({
        success: false,
        message: "Session expired. Please log in again.",
      });
    }

    req.user = safeUser;

    next();
  } catch (error) {
    console.error("Authentication error:", error);

    return res.status(500).json({
      success: false,
      message: "Authentication failed.",
    });
  }
}

export function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to perform this action.",
      });
    }

    next();
  };
}
