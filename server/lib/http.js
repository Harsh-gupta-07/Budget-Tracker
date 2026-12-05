import { ZodError } from "zod";
import { Prisma } from "@prisma/client";

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const notFound = (what = "Resource") => new HttpError(404, `${what} not found`);

export function errorHandler(err, req, res, _next) {
  if (err instanceof ZodError) {
    const issue = err.issues[0];
    const field = issue?.path?.join(".");
    return res.status(400).json({ error: field ? `${field}: ${issue.message}` : issue?.message || "Invalid input" });
  }
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") return res.status(409).json({ error: "That name is already in use" });
    if (err.code === "P2025") return res.status(404).json({ error: "Resource not found" });
  }
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Malformed JSON body" });
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
}
