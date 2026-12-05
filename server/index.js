import express from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { prisma } from "./db.js";
import { requireAuth } from "./lib/session.js";
import { errorHandler } from "./lib/http.js";
import authRoutes from "./routes/auth.js";
import categoryRoutes from "./routes/categories.js";
import expenseRoutes from "./routes/expenses.js";
import reminderRoutes from "./routes/reminders.js";
import { purgeExpiredDemos } from "./lib/demo.js";

const app = express();

// The Next.js app proxies /api/* to this server, so trust the local proxy's
// X-Forwarded-For for rate limiting. Override with TRUST_PROXY when deployed.
app.set("trust proxy", process.env.TRUST_PROXY ?? "loopback");
app.disable("x-powered-by");

app.use(helmet());
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/categories", requireAuth, categoryRoutes);
app.use("/api/expenses", requireAuth, expenseRoutes);
app.use("/api/reminders", requireAuth, reminderRoutes);

app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));
app.use(errorHandler);

// Hosts like Render and Railway assign the port through PORT.
const port = Number(process.env.PORT || process.env.API_PORT || 4000);
const server = app.listen(port, () => {
  console.log(`[api] listening on http://localhost:${port}`);
});

// Clear out expired demo accounts hourly.
const purgeTimer = setInterval(() => purgeExpiredDemos().catch(console.error), 60 * 60 * 1000);
purgeTimer.unref();

async function shutdown() {
  server.close();
  await prisma.$disconnect();
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
