import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import morgan from "morgan";
import { env, isProd } from "./config/env.js";
import { configurePassport, passport } from "./config/passport.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { notFound } from "./middlewares/notFound.js";
import routes from "./routes/index.js";

export function createApp() {
  const app = express();

  // Render / Vercel sit behind a proxy; needed for secure cookies and correct client IPs.
  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_URL,
      credentials: true,
    }),
  );
  app.use(
    "/api",
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 300,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      message: { success: false, data: null, message: "Too many requests. Try again in a few minutes." },
    }),
  );
  app.use(express.json({ limit: "100kb" }));
  app.use(cookieParser());
  app.use(morgan(isProd ? "combined" : "dev"));

  configurePassport();
  app.use(passport.initialize());

  app.get("/", (_req, res) => {
    res.json({ success: true, data: { name: "Dawa API" }, message: "See /api/health" });
  });

  app.use("/api", routes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
