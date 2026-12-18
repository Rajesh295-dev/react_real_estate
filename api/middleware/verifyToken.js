
import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
    const token = req.cookies?.token;

    if (!token) {
        return res.status(401).json({
            message: "Token is missing",
        });
    }

    jwt.verify(
        token,
        process.env.JWT_SECRET_KEY,
        { algorithms: ["HS256"] },
        (err, payload) => {
        if (err ||
            !payload ||
            typeof payload.id !== "string" ||
            !payload.id.trim()) {
            console.error("Token verification failed");

            return res.status(403).json({
                message: "Token is invalid or expired",
            });
        }

        req.userId = payload.id;
        req.isAdmin = payload.isAdmin || false;

        next();
    });
};
