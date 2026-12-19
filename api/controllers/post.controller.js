import prisma from "../lib/prisma.js";
import {
    optionalUserId,
    privatePropertyResponse,
    publicProperty,
    annotateSavedProperties,
} from "../lib/propertyResponses.js";
import {
    withTransaction,
    advancePostRevision,
    advanceUserRevision,
} from "../lib/transaction.js";
import {
    isObjectId,
    SavedPropertyError,
} from "../lib/savedProperties.js";

const POST_FIELDS = [
    "title", "price", "images", "address", "city",
    "bedroom", "bathroom", "latitude", "longitude",
    "type", "property",
];

const DETAIL_FIELDS = [
    "desc", "utilities", "pet", "income", "size",
    "school", "bus", "restaurant",
];

const pickFields = (input, fields) =>
    Object.fromEntries(
        fields
            .filter((key) => Object.hasOwn(input, key))
            .map((key) => [key, input[key]])
    );

const isObject = (value) =>
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value);


export const getPosts = async (req, res) => {
    const query = req.query;
    privatePropertyResponse(res);

    try {

        const price = { gte: parseInt(query.minPrice) || 0 };
        if (query.maxPrice != null && query.maxPrice !== "") {
            const maxPrice = Number(query.maxPrice);
            if (typeof query.maxPrice !== "string" || !query.maxPrice.trim() ||
                !Number.isSafeInteger(maxPrice) || maxPrice < 0) {
                return res.status(400).json({ message: "Invalid maximum price" });
            }
            price.lte = maxPrice;
        }

        const posts = await prisma.post.findMany({
            where: {
                city: query.city || undefined,
                type: query.type || undefined,
                property: query.property || undefined,
                bedroom: parseInt(query.bedroom) || undefined,
                price,

            },
        });

        // setTimeout(() => {
        //     res.status(200).json(posts)
        // }, 3000)

        const properties = await annotateSavedProperties(
            posts,
            optionalUserId(req)
        );

        return res.status(200).json(properties);


    } catch (err) {
        console.log(err)
        res.status(500).json({ message: "Failed to get Posts " })
    }
}



export const getPost = async (req, res) => {
    const id = req.params.id;
    privatePropertyResponse(res);

    if (!isObjectId(id)) {
        return res.status(404).json({ message: "Post not found" });
    }

    try {
        const post = await prisma.post.findUnique({
            where: { id },
            include: {
                postDetail: true,
                user: {
                    select: {
                        username: true,
                        avatar: true,
                    }
                }
            },
        });
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }
        const [property] = await annotateSavedProperties(
            [post],
            optionalUserId(req)
        );

        return res.status(200).json(property);

    } catch (err) {
        console.log(err)
        res.status(500).json({ message: "Failed to get Post " })
    }
}



export const addPost = async (req, res) => {
    const { postData, postDetail } = req.body || {};

    if (!isObject(postData) || !isObject(postDetail)) {
        return res.status(400).json({
            message: "Invalid property data"
        });
    }

    if (!isObjectId(req.userId)) {
        return res.status(401).json({
            message: "Invalid session",
        });
    }

    const userId = req.userId.toLowerCase();

    try {
        const newPost = await withTransaction(async tx => {
            const user = await tx.user.findUnique({
                where: { id: userId },
                select: { id: true, revision: true },
            });

            if (!user) {
                throw new SavedPropertyError(
                    401, "Invalid session"
                );
            }

            await advanceUserRevision(tx, user);

            return tx.post.create({
                data: {
                    ...pickFields(postData, POST_FIELDS),
                    userId,
                    postDetail: {
                        create: pickFields(postDetail, DETAIL_FIELDS),
                    },
                },
            });
        });

        return res.status(200).json(publicProperty(newPost));
    } catch (error) {
        if (error instanceof SavedPropertyError) {
            return res.status(error.status).json({
                message: error.message,
            });
        }
        return res.status(500).json({
            message: "Failed to create property"
        });
    }
};

export const updatePost = async (req, res) => {
    const id = req.params.id;
    const body = req.body;

    if (!isObject(body)) {
        return res.status(400).json({
            message: "Invalid property data"
        });
    }

    const postData = body.postData ?? body;
    const postDetail = body.postDetail;

    if (!isObject(postData) ||
        (postDetail !== undefined && !isObject(postDetail))) {
        return res.status(400).json({
            message: "Invalid property data"
        });
    }

    const data = pickFields(postData, POST_FIELDS);

    if (postDetail !== undefined) {
        const details = pickFields(postDetail, DETAIL_FIELDS);

        if (Object.keys(details).length > 0) {
            data.postDetail = { update: details };
        }
    }

    if (Object.keys(data).length === 0) {
        return res.status(400).json({
            message: "No editable property fields"
        });
    }

    try {
        const post = await prisma.post.findUnique({
            where: { id },
        });

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        if (post.userId !== req.userId) {
            return res.status(403).json({
                message: "Not Authorized!"
            });
        }

        const updated = await prisma.post.update({
            where: { id, userId: req.userId },
            data,
        });

        return res.status(200).json(publicProperty(updated));
    } catch {
        return res.status(500).json({
            message: "Failed to update property"
        });
    }
};

export const deletePost = async (req, res) => {
    const id = req.params.id;
    const tokenUserId = req.userId;

    if (!isObjectId(tokenUserId)) {
        return res.status(401).json({
            message: "Invalid session",
        });
    }

    if (!isObjectId(id)) {
        return res.status(400).json({
            message: "Invalid property ID",
        });
    }

    const postId = id.toLowerCase();
    const ownerId = tokenUserId.toLowerCase();

    try {
        await withTransaction(async (tx) => {
            const post = await tx.post.findUnique({
                where: { id: postId },
                select: {
                    id: true,
                    userId: true,
                    revision: true,
                },
            });

            if (!post) {
                throw new SavedPropertyError(
                    404,
                    "Post not found"
                );
            }

            if (post.userId !== ownerId) {
                throw new SavedPropertyError(
                    403,
                    "Not Authorized!"
                );
            }

            await advancePostRevision(tx, post);

            await tx.savedPost.deleteMany({
                where: { postId },
            });

            await tx.postDetail.deleteMany({
                where: { postId },
            });

            await tx.post.delete({
                where: {
                    id: postId,
                    userId: ownerId,
                },
            });
        });

        return res.status(200).json({
            message: "Post Deleted Successfully!",
        });
    } catch (error) {
        if (error instanceof SavedPropertyError) {
            return res.status(error.status).json({
                message: error.message,
            });
        }

        return res.status(500).json({
            message: "Failed to delete property",
        });
    }
};
