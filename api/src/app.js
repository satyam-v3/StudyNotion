import express from "express";
import cors from "cors";

import cookieParser from "cookie-parser";
import routes from "./routes/index.js";
import { env } from "./config/env.js";
import { globalLimiter } from "./middleware/rateLimit.middleware.js";
import { AppError } from "./utils/AppError.js";
import { errorHandler } from "./middleware/error.middleware.js";

const app = express();

if (env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

app.use(cookieParser());
app.use(
    cors({
        origin: env.CLIENT_URL,
        credentials: true,
    })
);

app.use(express.json());

app.use("/api", globalLimiter);
app.use("/api", routes);

app.use((req, res, next) => {
    next(new AppError(`Route ${req.originalUrl} not found`, 404));
});

app.use(errorHandler);

export default app;