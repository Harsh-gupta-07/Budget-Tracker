import { Router } from "express";
import bcrypt from "bcryptjs";
import rateLimit from "express-rate-limit";
import { prisma } from "../db.js";
import { HttpError } from "../lib/http.js";
import { startSession, endSession, requireAuth, sessionUserId, COOKIE_NAME } from "../lib/session.js";
import { createDemoUser } from "../lib/demo.js";
import * as schemas from "../lib/schemas.js";
import * as serialize from "../lib/serialize.js";

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many attempts, please try again in a few minutes" },
});

const demoLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many demo accounts created, please try again later" },
});

// A real hash to compare against when the email is unknown, so response time
// does not reveal which emails have accounts.
const DUMMY_HASH = bcrypt.hashSync("dummy-password-for-timing", 12);

router.post("/signup", authLimiter, async (req, res) => {
  const { email, password } = schemas.signup.parse(req.body);
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new HttpError(409, "An account with this email already exists");
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({ data: { email, passwordHash } });
  startSession(res, user);
  res.status(201).json({ user: serialize.user(user) });
});

router.post("/login", authLimiter, async (req, res) => {
  const { email, password } = schemas.credentials.parse(req.body);
  const user = await prisma.user.findUnique({ where: { email } });
  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !user.passwordHash || !ok) throw new HttpError(401, "Incorrect email or password");
  startSession(res, user);
  res.json({ user: serialize.user(user) });
});

router.post("/demo", demoLimiter, async (req, res) => {
  const user = await createDemoUser();
  startSession(res, user);
  res.status(201).json({ user: serialize.user(user) });
});

router.post("/logout", async (req, res) => {
  // Demo accounts are throwaway: delete them as soon as the visitor leaves.
  const userId = sessionUserId(req);
  if (userId) await prisma.user.deleteMany({ where: { id: userId, isDemo: true } });
  endSession(res);
  res.status(204).end();
});

// Answers 200 with user: null when signed out, so checking costs no error.
router.get("/me", async (req, res) => {
  const userId = sessionUserId(req);
  const user = userId ? await prisma.user.findUnique({ where: { id: userId } }) : null;
  if (!user && req.cookies?.[COOKIE_NAME]) endSession(res);
  res.json({ user: user ? serialize.user(user) : null });
});

router.patch("/password", authLimiter, requireAuth, async (req, res) => {
  if (req.user.isDemo) throw new HttpError(403, "Demo accounts cannot change password");
  const { currentPassword, newPassword } = schemas.changePassword.parse(req.body);
  const ok = await bcrypt.compare(currentPassword, req.user.passwordHash);
  if (!ok) throw new HttpError(400, "Current password is incorrect");
  const passwordHash = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({ where: { id: req.user.id }, data: { passwordHash } });
  res.status(204).end();
});

router.delete("/account", requireAuth, async (req, res) => {
  await prisma.user.delete({ where: { id: req.user.id } });
  endSession(res);
  res.status(204).end();
});

export default router;
