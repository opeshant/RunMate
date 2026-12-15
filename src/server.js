
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(helmet());
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
}));
app.use(express.json());
app.use(morgan("dev"));


app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "RunMate backend is running!"
    });
});


app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        service: "RunMate API",
        status: "healthy",
        timestamp: new Date().toISOString()
    });
});


const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`RunMate server running on port ${PORT}`);
});
