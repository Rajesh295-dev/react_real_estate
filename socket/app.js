import { Server } from "socket.io";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";

dotenv.config();

const secret = process.env.SOCKET_SIGNING_SECRET;
const origin = process.env.CORS_ORIGIN;

if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error("A strong SOCKET_SIGNING_SECRET is required");
}

if (!origin) {
    throw new Error("CORS_ORIGIN is required");
}

const io = new Server({
    cors: {
        origin,
        credentials: true,
    },
    maxHttpBufferSize: 100_000,
    allowRequest: (req, callback) => {
        callback(null, req.headers.origin === origin);
    },
});

const verificationOptions = {
    algorithms: ["HS256"],
    audience: "reactestate-socket",
    issuer: "reactestate-api",
};

const delivered = new Map();

const cleanup = setInterval(() => {
    const now = Date.now();

    for (const [id, expiry] of delivered) {
        if (expiry <= now) {
            delivered.delete(id);
        }
    }
}, 10000);

cleanup.unref();

io.use((socket, next) => {
    try {
        const payload = jwt.verify(
            socket.handshake.auth?.ticket,
            secret,
            verificationOptions
        );

        if (
            payload.purpose !== "socket-connect" ||
            typeof payload.sub !== "string" ||
            !payload.sub ||
            !Number.isFinite(payload.exp)
        ) {
            throw new Error("Invalid ticket");
        }

        socket.data.userId = payload.sub;
        socket.data.expiresAt = payload.exp * 1000;

        next();
    } catch {
        next(new Error("Unauthorized"));
    }
});

io.on("connection", (socket) => {
    socket.join(`user:${socket.data.userId}`);

    const expiryTimer = setTimeout(() => {
        socket.disconnect(true);
    }, Math.max(0, socket.data.expiresAt - Date.now()));

    socket.on("sendMessage", (input, callback) => {
        const reply = typeof callback === "function"
            ? callback
            : () => {};

        try {
            if (Date.now() >= socket.data.expiresAt) {
                throw new Error("Session expired");
            }

            const payload = jwt.verify(
                input?.deliveryTicket,
                secret,
                verificationOptions
            );

            if (
                payload.purpose !== "message-delivery" ||
                payload.sub !== socket.data.userId ||
                !Array.isArray(payload.recipientIds) ||
                !payload.recipientIds.every(
                    (id) => typeof id === "string" && id.length > 0
                ) ||
                typeof payload.jti !== "string" ||
                !Number.isFinite(payload.exp) ||
                payload.message?.id !== payload.jti ||
                payload.message?.userId !== payload.sub
            ) {
                throw new Error("Invalid delivery authorization");
            }

            if (delivered.has(payload.jti)) {
                return reply({ ok: true, duplicate: true });
            }

            delivered.set(payload.jti, payload.exp * 1000);

            for (const recipientId of new Set(payload.recipientIds)) {
                if (recipientId !== socket.data.userId) {
                    io.to(`user:${recipientId}`)
                        .emit("getMessage", payload.message);
                }
            }

            reply({ ok: true });
        } catch {
            reply({ ok: false, message: "Unauthorized delivery" });
        }
    });

    socket.on("disconnect", () => {
        clearTimeout(expiryTimer);
    });
});

io.listen(4000, () => {
    console.log("Socket server listening on port 4000");
});
