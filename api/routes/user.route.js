
import express from "express";

import {
    deleteUser,
    updateUser,
    savePost,
    putSavedPost,
    deleteSavedPost,
    profilePosts,
    getNotificationsNumber
} from "../controllers/user.controller.js";

import {
    verifyToken,
    verifySavedPropertyToken,
} from "../middleware/verifyToken.js";

const router = express.Router();

router.put("/:id", verifyToken, updateUser);
router.delete("/:id", verifyToken, deleteUser);
router.post("/save", verifyToken, savePost);
router.put("/saved/:postId", verifySavedPropertyToken, putSavedPost);
router.delete("/saved/:postId", verifySavedPropertyToken, deleteSavedPost);
router.get("/profilePosts", verifyToken, profilePosts);
router.get("/notification", verifyToken, getNotificationsNumber);

export default router;
