
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";

import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import runRoutes from "./routes/runRoutes.js";
import weatherRoutes from "./routes/weatherRoutes.js";
import airQualityRoutes from "./routes/airQualityRoutes.js";
import environmentSafetyRoutes from "./routes/environmentSafetyRoutes.js";
import mapRoutes from "./routes/mapRoutes.js";
import distanceRoutes from "./routes/distanceRoutes.js";
import routingRoutes from "./routes/routingRoutes.js";
import runningTimeRoutes from "./routes/runningTimeRoutes.js";
import routeSafetyRoutes from "./routes/routeSafetyRoutes.js";
import alternativeRouteRoutes from "./routes/alternativeRouteRoutes.js";
import routeComparisonRoutes from "./routes/routeComparisonRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import eventDetailsRoutes from "./routes/eventDetailsRoutes.js";
import hospitalRoutes from "./routes/hospitalRoutes.js";
import sosRoutes from "./routes/sosRoutes.js";

dotenv.config();

const app = express();

// Middlewares
app.use(helmet());

app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json());
app.use(morgan("dev"));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/runs", runRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/air-quality", airQualityRoutes);
app.use("/api/environment/safety", environmentSafetyRoutes);
app.use("/api/maps", mapRoutes);
app.use("/api/distance", distanceRoutes);
app.use("/api/routing", routingRoutes);
app.use("/api/running-time", runningTimeRoutes);
app.use("/api/route-safety", routeSafetyRoutes);
app.use("/api/routes", alternativeRouteRoutes);
app.use("/api/routes", routeComparisonRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/event-details", eventDetailsRoutes);
app.use("/api/hospitals", hospitalRoutes);
app.use("/api/sos", sosRoutes);

// Home route
app.get("/", (req, res) => {
    return res.status(200).json({
        success: true,
        message: "RunMate backend is running!"
    });
});

// Health check route
app.get("/api/health", (req, res) => {
    return res.status(200).json({
        success: true,
        service: "RunMate API",
        status: "healthy",
        timestamp: new Date().toISOString()
    });
});

// Handle unknown routes
app.use((req, res) => {
    return res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`
    });
});

// Start server after database connection
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`RunMate server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Failed to start server:", error.message);
        process.exit(1);
    }
};

startServer();
