import { socketTicket } from "../controllers/auth.controller.js";
import { verifyToken as verifySocketSession } from "../middleware/verifyToken.js";
import express from "express";
import { login, logout, register } from "../controllers/auth.controller.js";
const router = express.Router();


router.post("/register", register)

router.post("/login", login)

router.post("/logout", logout)




router.post("/socket-ticket", verifySocketSession, socketTicket);

export default router;