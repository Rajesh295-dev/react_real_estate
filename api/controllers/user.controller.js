
import prisma from "../lib/prisma.js";
import bcrypt from "bcrypt";
import {
    withTransaction,
    advanceUserRevision,
} from "../lib/transaction.js";
import {
    privatePropertyResponse,
    publicProperty,
} from "../lib/propertyResponses.js";
import {
    mutateSavedProperty,
    isObjectId,
    SavedPropertyError,
} from "../lib/savedProperties.js";

export const updateUser = async (req, res) => {
    const id = req.params.id;
    const tokenUserId = req.userId;
    const { password, avatar, username, email } = req.body || {};

    if (id !== tokenUserId) {
        return res.status(403).json({ message: "Not Authorized!" });
    }

    if ([password, avatar, username, email].some(
        (value) => value !== undefined && typeof value !== "string"
    )) {
        return res.status(400).json({
            message: "Invalid profile fields"
        });
    }

    let updatedPassword = null;

    try {
        if (password) {
            updatedPassword = await bcrypt.hash(password, 10);
        }

        const updatedUser = await prisma.user.update({
            where: { id },
            data: {
                ...(username !== undefined && { username }),
                ...(email !== undefined && { email }),
                ...(updatedPassword && { password: updatedPassword }),
                ...(avatar && { avatar }),
            },
        });

        const {
            password: userPassword,
            revision: internalRevision,
            ...rest
        } = updatedUser;

        res.status(200).json(rest);

    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Failed to update User " });
    }
};

export const deleteUser = async (req, res) => {
    const id = req.params.id;
    const tokenUserId = req.userId;

    if (id !== tokenUserId) {
        return res.status(403).json({
            message: "Not Authorized!",
        });
    }

    if (!isObjectId(tokenUserId)) {
        return res.status(401).json({
            message: "Invalid session",
        });
    }

    const userId = id.toLowerCase();

    try {
        await withTransaction(async (tx) => {
            const user = await tx.user.findUnique({
                where: { id: userId },
                select: {
                    id: true,
                    revision: true,
                },
            });

            if (!user) {
                throw new SavedPropertyError(
                    401,
                    "Invalid session"
                );
            }

            await advanceUserRevision(tx, user);

            const ownedProperty = await tx.post.findFirst({
                where: { userId },
                select: { id: true },
            });

            const existingChat = await tx.chat.findFirst({
                where: {
                    userIDs: { has: userId },
                },
                select: { id: true },
            });

            if (ownedProperty || existingChat) {
                throw new SavedPropertyError(
                    409,
                    "Account has existing properties or conversations"
                );
            }

            await tx.savedPost.deleteMany({
                where: { userId },
            });

            await tx.user.delete({
                where: { id: userId },
            });
        });

        return res.status(200).json({
            message: "User Deleted Successfully!",
        });
    } catch (error) {
        if (error instanceof SavedPropertyError) {
            return res.status(error.status).json({
                message: error.message,
            });
        }

        return res.status(500).json({
            message: "Failed to get delete User ",
        });
    }
};

const handleSavedProperty = async (
    req,
    res,
    operation,
    legacy = false
) => {
    res.set("Cache-Control", "private, no-store");

    try {
        const result = await mutateSavedProperty(
            req.userId,
            legacy ? req.body?.postId : req.params.postId,
            operation
        );

        if (legacy) {
            return res.status(200).json({
                message: result.isSaved
                    ? "saved post  Successfully!"
                    : "saved post removed Successfully!",
            });
        }

        return res.status(200).json(result);
    } catch (error) {
        if (error instanceof SavedPropertyError) {
            return res.status(error.status).json({
                message: error.message,
            });
        }

        console.error("Saved property operation failed", {
            name: error?.name,
            code: error?.code,
            target: error?.meta?.target,
            operation,
        });

        return res.status(500).json({
            message: "Failed to update saved property",
        });
    }
};

export const savePost = (req, res) =>
    handleSavedProperty(req, res, "toggle", true);

export const putSavedPost = (req, res) =>
    handleSavedProperty(req, res, "save");

export const deleteSavedPost = (req, res) =>
    handleSavedProperty(req, res, "unsave");

export const profilePosts = async (req, res) => {
    const tokenUserId = req.userId;
    privatePropertyResponse(res);



    try {
        const userPosts = await prisma.post.findMany({
            where: {
                userId: tokenUserId,
            },
        });

        const saved = await prisma.savedPost.findMany({
            where: {
                userId: tokenUserId,
            },
            include: {
                post: true,
            },
        });

        const savedIds = new Set(
            saved.map((item) => item.postId)
        );

        const savedPosts = saved.map((item) => ({
            ...publicProperty(item.post),
            isSaved: true,
        }));

        const annotatedUserPosts = userPosts.map((post) => ({
            ...publicProperty(post),
            isSaved: savedIds.has(post.id),
        }));

        res.status(200).json({
            userPosts: annotatedUserPosts,
            savedPosts,
        });

    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "Failed to get Posts and saved Posts ",
        });
    }
};

export const getNotificationsNumber = async (req, res) => {
    const tokenUserId = req.userId;

    try {
        const number = await prisma.chat.count({
            where: {
                userIDs: {
                    hasSome: [tokenUserId],
                },
                NOT: {
                    seenBy: {
                        hasSome: [tokenUserId],
                    },
                },
            },
        });

        res.status(200).json(number);

    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "Failed to get Posts and saved Posts ",
        });
    }
};
