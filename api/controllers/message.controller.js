import { withTransaction } from "../lib/transaction.js";
import jwt from "jsonwebtoken";




export const addMessage = async (req, res) => {
    const tokenUserId = req.userId;
    const chatId = req.params.chatId;
    const text = req.body?.text;

    if (typeof text !== "string" ||
        !text.trim() ||
        text.length > 10000) {
        return res.status(400).json({
            message: "Invalid message"
        });
    }
    try {
        const result = await withTransaction(async (tx) => {
            const chat = await tx.chat.findUnique({
                where: {
                    id: chatId,
                    userIDs: {
                        hasSome: [tokenUserId],
                    },
                },

            });
            if (!chat) return null;
            const message = await tx.message.create({
                data: {
                    text,
                    chatId,
                    userId: tokenUserId,
                },
            });

            await tx.chat.update({
                where: {
                    id: chatId,
                    userIDs: {
                        hasSome: [tokenUserId],
                    },
                },
                data: {
                    seenBy: [tokenUserId],
                    lastMessage: text,
                },
            });
            return { chat, message };
        });
        if (!result) return res.status(404).json({ message: "No any message" });
        const { chat, message } = result;
        const secret = process.env.SOCKET_SIGNING_SECRET;
        const recipientIds = chat.userIDs.filter(
            (id) => id !== tokenUserId
        );

        const deliveryTicket = secret && Buffer.byteLength(secret) >= 32
            ? jwt.sign(
                {
                    sub: tokenUserId,
                    purpose: "message-delivery",
                    recipientIds,
                    message,
                },
                secret,
                {
                    algorithm: "HS256",
                    audience: "reactestate-socket",
                    issuer: "reactestate-api",
                    expiresIn: "30s",
                    jwtid: message.id,
                }
            )
            : null;

        return res.status(200).json({
            ...message,
            deliveryTicket,
        });

    } catch (err) {
        // console.log(err)
        res.status(500).json({ message: "Failed to get Users " })
    }
}



