
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import authRoute from "./routes/auth.route.js";
import postRoute from "./routes/post.route.js";
import userRoute from "./routes/user.route.js";
import chatRoute from "./routes/chat.route.js";
import messageRoute from "./routes/message.route.js";

import neighborhoodRoute from "./routes/neighborhood.route.js";

const app = express();

// Middleware
app.use(express.json());
app.use(cookieParser());

app.use(
    cors({
        origin: process.env.CLIENT_URL,
        methods: ["POST", "GET", "PUT", "DELETE"],
        credentials: true,
    })
);

// Application routes
app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);
app.use("/api/posts", postRoute);
app.use("/api/chats", chatRoute);
app.use("/api/messages", messageRoute);
app.use("/api/neighborhood", neighborhoodRoute);

// Root endpoint
app.get("/", (req, res) => {
    res.status(200).send("Welcome to the React Real Estate API!");
});

// Health check
app.get("/api/health", (req, res) => {
    res.status(200).json({ status: "OK" });
});

// Export the application for Vercel
export default app;
