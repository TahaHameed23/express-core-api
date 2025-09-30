import express from "express";
import { pinoHttp } from "pino-http";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { logger } from "../lib/logger";
import { errorHandler } from "../middlewares/error";

const app = express();

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(pinoHttp({ logger }));
app.use(helmet());
app.use(cors({ origin: "*" }));
app.use(
    rateLimit({
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: 100, // limit each IP to 100 requests per windowMs
    })
);

app.get("/healthz", (req, res) => {
    res.json({ ok: true });
});

// fallback
app.use((_, res) => res.status(404).json({ error: "not_found" }));
app.use(errorHandler);

export default app;
