import express from "express";
import mongoose from "mongoose";
import { clientCors } from "./services/clientCors.js";
import dotenv from "dotenv";

import authRoutes from "./routes/authRoutes.js";
import organizationRoutes from "./routes/organizationRoutes.js";
import { prepareOrganizationIndexes } from "./services/organizationIndexes.js";
import itemRoutes, { itemRequestError } from "./routes/itemRoutes.js";
import { prepareItemIndexes, prepareDeletedItemIndexes } from "./services/itemIndexes.js";
import { startCleanupScheduler } from "./services/cleanupScheduler.js";
import { prepareIdentityIndexes } from "./services/identityMigration.js";

import { prepareSessionIndexes } from "./services/sessions.js";

dotenv.config();

if (process.env.NODE_ENV === "production" && !process.env.JWT_SECRET?.trim()) {
  throw new Error("JWT_SECRET is required in production.");
}

const app = express();

app.use(clientCors(process.env));

// Read JSON request body
app.use(express.json());

// Backend test
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Notiva backend is running",
  });
});

// Auth API
app.use("/api/auth", authRoutes);
app.use("/api/organizations", organizationRoutes);
app.use("/api/items", itemRoutes);
app.use(itemRequestError);

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    await prepareIdentityIndexes();
    await prepareSessionIndexes();
    await prepareOrganizationIndexes();
    await prepareItemIndexes();
    await prepareDeletedItemIndexes();
    startCleanupScheduler();
    console.log("MongoDB connected");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Backend startup failed during database initialization:", error.name);
  });
