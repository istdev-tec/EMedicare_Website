import jwt from "jsonwebtoken";
import { createHmac } from "node:crypto";
export function passwordVersion(passwordHash) {
  return createHmac("sha256", process.env.JWT_SECRET)
    .update(passwordHash)
    .digest("hex");
}

export function generateToken(userId, passwordHash) {
  return jwt.sign(
    {
      sub: userId,
      pv: passwordVersion(passwordHash),
    },
    process.env.JWT_SECRET,
    {
      algorithm: "HS256",
      expiresIn: "2h",
    },
  );
}

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
};

export function setAuthCookie(res, token) {
  res.cookie("token", token, {
    ...cookieOptions,
    maxAge: 2 * 60 * 60 * 1000,
  });
}

export function clearAuthCookie(res) {
  res.clearCookie("token", cookieOptions);
}
