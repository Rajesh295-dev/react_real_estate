import {
    withTransaction,
    advancePostRevision,
    advanceUserRevision,
} from "./transaction.js";

export const isObjectId = (value) =>
    typeof value === "string" &&
    /^[a-fA-F0-9]{24}$/.test(value);

export class SavedPropertyError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

export async function mutateSavedProperty(
    userId,
    postId,
    operation
) {
    if (!isObjectId(userId)) {
        throw new SavedPropertyError(401, "Invalid session");
    }

    if (!isObjectId(postId)) {
        throw new SavedPropertyError(400, "Invalid property ID");
    }

    if (!["save", "unsave", "toggle"].includes(operation)) {
        throw new Error("Invalid saved-property operation");
    }

    userId = userId.toLowerCase();
    postId = postId.toLowerCase();

    return withTransaction(async (tx) => {
        const user = await tx.user.findUnique({
            where: { id: userId },
            select: { id: true, revision: true },
        });

        if (!user) {
            throw new SavedPropertyError(401, "Invalid session");
        }

        const post = await tx.post.findUnique({
            where: { id: postId },
            select: {
                id: true,
                revision: true,
            },
        });

        if (!post) {
            throw new SavedPropertyError(404, "Post not found");
        }

        await advanceUserRevision(tx, user);
        await advancePostRevision(tx, post);

        const existing = await tx.savedPost.findUnique({
            where: {
                userId_postId: { userId, postId },
            },
            select: { id: true },
        });

        const shouldSave =
            operation === "save" ||
            (operation === "toggle" && !existing);

        if (shouldSave && !existing) {
            await tx.savedPost.create({
                data: { userId, postId },
            });
        }

        if (!shouldSave && existing) {
            await tx.savedPost.deleteMany({
                where: { userId, postId },
            });
        }

        return {
            postId,
            isSaved: shouldSave,
        };
    });
}
