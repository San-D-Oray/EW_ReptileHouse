import cors from "cors";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import apiRoutes from "./routes/index.js";

const app = express();

app.use(
  cors({
    origin: (process.env.FRONTEND_ORIGIN || "http://localhost:3000")
      .split(",")
      .map((origin) => origin.trim())
  })
);
app.use(helmet());
app.use(express.json());
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 }));
app.use("/api", apiRoutes);

app.use((error, _request, response, _next) => {
  console.error(error);
  if (error.code === "P2002") {
    return response.status(409).json({ message: "Data dengan nilai tersebut sudah terdaftar." });
  }
  const status = Number.isInteger(error.status) ? error.status : 500;
  const message =
    status < 500 ? error.message : "Terjadi kesalahan internal.";
  return response.status(status).json({ message });
});

export default app;
