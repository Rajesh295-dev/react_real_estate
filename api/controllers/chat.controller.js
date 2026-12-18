import prisma from "../lib/prisma.js";
import {
    withTransaction,
    advanceUserRevision,
} from "../lib/transaction.js";
import {
    isObjectId,
    SavedPropertyError,
} from "../lib/savedProperties.js";

export const getChats = async (req, res) => {
    const tokenUserId = req.userId;
    // console.log(tokenUserId)


    try {
        const chats = await prisma.chat.findMany({
            where: {
                userIDs: {
                    hasSome: [tokenUserId],
                },
            },
        });

        for (const chat of chats) {
            const receiverId = chat.userIDs.find((id) => id !== tokenUserId);
            // console.log(receiverId)

            if (receiverId) {
                const receiver = await prisma.user.findUnique({
                    where: {
                        id: receiverId,
                    },
                    select: {
                        id: true,
                        username: true,
                        avatar: true,
                    },
                });
                chat.receiver = receiver;
            }


        }

        res.status(200).json(chats);
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Failed to get chats!" });
    }
};

export const getChat = async (req, res) => {
    const tokenUserId = req.userId;

    try {
        const chat = await prisma.chat.findUnique({
            where: {
                id: req.params.id,
                userIDs: {
                    hasSome: [tokenUserId],
                }
            },
            include: {
                messages: {
                    orderBy: {
                        createdAt: "asc"
                    }
                }
            }
        });

        if (!chat) {
            return res.status(404).json({
                message: "Chat not found"
            });
        }

        await prisma.chat.update({
            where: {
                id: req.params.id,
                userIDs: {
                    hasSome: [tokenUserId]
                }
            },
            data: {
                seenBy: {
                    push: [tokenUserId]
                }
            }
        })
        res.status(200).json(chat)

    } catch (err) {
        console.log(err)
        res.status(500).json({ message: "Failed to get Chat " })
    }
}

export const postChat = async (req, res) => {
    if (!isObjectId(req.userId)) {
        return res.status(401).json({
            message: "Invalid session",
        });
    }

    if (!isObjectId(req.body?.receiverId)) {
        return res.status(400).json({
            message: "Invalid receiver ID",
        });
    }

    const senderId = req.userId.toLowerCase();
    const receiverId = req.body.receiverId.toLowerCase();

    try {
        const newChat = await withTransaction(async tx => {
            // Acquire participant fences in stable order.
            const participantIds = [
                ...new Set([senderId, receiverId]),
            ].sort();

            for (const id of participantIds) {
                const user = await tx.user.findUnique({
                    where: { id },
                    select: { id: true, revision: true },
                });

                if (!user) {
                    throw new SavedPropertyError(
                        id === senderId ? 401 : 404,
                        id === senderId
                            ? "Invalid session"
                            : "Receiver not found"
                    );
                }

                await advanceUserRevision(tx, user);
            }

            return tx.chat.create({
                data: {
                    userIDs: [senderId, receiverId],
                },
            });
        });

        return res.status(200).json(newChat);
    } catch (error) {
        if (error instanceof SavedPropertyError) {
            return res.status(error.status).json({
                message: error.message,
            });
        }

        return res.status(500).json({
            message: "Failed to post Chats ",
        });
    }
};

export const readChat = async (req, res) => {
    const tokenUserId = req.userId;
    try {

        const chat = await prisma.chat.update({
            where: {
                id: req.params.id,
                userIDs: {
                    hasSome: [tokenUserId]
                },
            },
            data: {
                seenBy: {
                    set: [tokenUserId]
                }
            }
        });
        res.status(200).json(chat)

    } catch (err) {
        console.log(err)
        res.status(500).json({ message: "Failed to read Chats " })
    }
}

