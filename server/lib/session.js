import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { prisma } from "../db.js";
import { HttpError } from "./http.js";

export const COOKIE_NAME = "bt_session";
const isProd = process.env.NODE_ENV === "production";

let secret = process.env.JWT_SECRET;
if (!secret) {
  if (isProd) throw new Error("JWT_SECRET must be set in production");
  secret = crypto.randomBytes(32).toString("hex");
  console.warn("[api] JWT_SECRET not set: using a random secret, sessions will reset when the server restarts.");
}

const DAY = 24 * 60 * 60 * 1000;
export const DEMO_TTL_MS = DAY;
const USER_TTL_MS = 7 * DAY;

export function startSession(res, user) {
  const ttl = user.isDemo ? DEMO_TTL_MS : USER_TTL_MS;
  const token = jwt.sign({ sub: user.id }, secret, { expiresIn: Math.floor(ttl / 1000) });
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    maxAge: ttl,
    path: "/",
  });
}

export function endSession(res) {
  res.clearCookie(COOKIE_NAME, { httpOnly: true, sameSite: "lax", secure: isProd, path: "/" });
}

/** The user id in a valid session cookie, or null. */
export function sessionUserId(req) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return null;
  try {
    return jwt.verify(token, secret).sub;
  } catch {
    return null;
  }
}

/** Loads the signed-in user into req.user, or answers 401. */
export async function requireAuth(req, res, next) {
  if (!req.cookies?.[COOKIE_NAME]) return next(new HttpError(401, "Not signed in"));
  const userId = sessionUserId(req);
  if (!userId) {
    endSession(res);
    return next(new HttpError(401, "Session expired, please sign in again"));
  }
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    endSession(res);
    return next(new HttpError(401, "Account no longer exists"));
  }
  req.user = user;
  next();
}
