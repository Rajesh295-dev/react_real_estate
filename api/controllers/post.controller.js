import prisma from "../lib/prisma.js";
import jwt from "jsonwebtoken";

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

    try {

        const posts = await prisma.post.findMany({
            where: {
                city: query.city || undefined,
                type: query.type || undefined,
                property: query.property || undefined,
                bedroom: parseInt(query.bedroom) || undefined,
                price: {
                    gte: parseInt(query.minPrice) || 0,
                    lte: parseInt(query.maxPrice) || 100000,
                }

            },
        });

        // setTimeout(() => {
        //     res.status(200).json(posts)
        // }, 3000)

        res.status(200).json(posts)


    } catch (err) {
        console.log(err)
        res.status(500).json({ message: "Failed to get Posts " })
    }
}



export const getPost = async (req, res) => {
    const id = req.params.id;

    // Validate the ObjectID
    // if (!ObjectId.isValid(id)) {
    //     return res.status(400).json({ message: 'Invalid ID format' });
    // }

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
        const token = req.cookies?.token;
        let payload = null;
        let isSaved = false;

        if (token) {
            try {
                payload = jwt.verify(
                    token,
                    process.env.JWT_SECRET_KEY,
                    { algorithms: ["HS256"] }
                );
            } catch {
                // Public listings remain available to anonymous users.
            }
        }

        if (payload && typeof payload.id === "string") {
            const saved = await prisma.savedPost.findUnique({
                where: {
                    userId_postId: {
                        postId: id,
                        userId: payload.id,
                    },
                },
            });

            isSaved = Boolean(saved);
        }

        return res.status(200).json({ ...post, isSaved });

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

    try {
        const newPost = await prisma.post.create({
            data: {
                ...pickFields(postData, POST_FIELDS),
                userId: req.userId,
                postDetail: {
                    create: pickFields(postDetail, DETAIL_FIELDS),
                },
            },
        });

        return res.status(200).json(newPost);
    } catch {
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

        return res.status(200).json(updated);
    } catch {
        return res.status(500).json({
            message: "Failed to update property"
        });
    }
};

export const deletePost = async (req, res) => {

    const id = req.params.id;
    const tokenUserId = req.userId;


    try {

        const post = await prisma.post.findUnique({
            where: { id }
        })
        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        if (post.userId !== tokenUserId) {
            return res.status(403).json({ message: "Not Authorized!" })
        }

        await prisma.post.delete({
            where: { id, userId: tokenUserId }
        })
        res.status(200).json({ message: "Post Deleted Successfully!" })
    } catch (err) {
        // console.log(err)
        res.status(500).json({ message: "Failed to get delete Post " })
    }
}