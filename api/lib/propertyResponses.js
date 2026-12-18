import jwt from "jsonwebtoken";
import prisma from "./prisma.js";
import { isObjectId } from "./savedProperties.js";

export function optionalUserId(req) {
    const token = req.cookies?.token;

    if (!token) return null;

    try {
        const payload = jwt.verify(
            token,
            process.env.JWT_SECRET_KEY,
            { algorithms: ["HS256"] }
        );

        return isObjectId(payload?.id)
            ? payload.id.toLowerCase()
            : null;
    } catch {
        return null;
    }
}

export function privatePropertyResponse(res) {
    res.set("Cache-Control", "private, no-store");
    res.vary("Cookie");
}

export function publicProperty(post) {
    const { revision, ...property } = post;
    return property;
}

export async function annotateSavedProperties(posts, userId) {
    let savedIds = new Set();

    if (isObjectId(userId) && posts.length > 0) {
        const saved = await prisma.savedPost.findMany({
            where: {
                userId: userId.toLowerCase(),
                postId: {
                    in: posts.map((post) => post.id),
                },
            },
            select: { postId: true },
        });

        savedIds = new Set(
            saved.map((item) => item.postId)
        );
    }

    return posts.map((post) => ({
        ...publicProperty(post),
        isSaved: savedIds.has(post.id),
    }));
}
