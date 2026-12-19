import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../lib/prisma.js";

const cookieOptions = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
});

export const register = async (req, res) => {
    const { username, password, email, } = (req.body);
    // console.log(req.body)
    //db operations

    try {
        //hash the password
        const hashedPassword = await bcrypt.hash(password, 10);
        // console.log(hashedPassword)
        //create a new user 

        const newUser = await prisma.user.create({
            data: {
                username,
                email,
                password: hashedPassword,
            }
        });
        // console.log(newUser)
        res.status(201).json({ message: "User created Successfully!" })
    } catch (err) {
        console.error("Registration failed", {
            name: err?.name,
            code: err?.code,
        });

        if (err?.code === "P2002") {
            return res.status(409).json({
                message: "Username or email already exists."
            });
        }

        return res.status(500).json({
            message: "Failed to create user!"
        });
    }


}



//it will send the token via Cookies 

export const login = async (req, res) => {
    const { username, password } = req.body;

    try {
        // CHECK IF THE USER EXISTS

        const user = await prisma.user.findUnique({
            where: { username },
        });

        if (!user) return res.status(400).json({ message: "Invalid Credentials!" });

        // CHECK IF THE PASSWORD IS CORRECT

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid)
            return res.status(400).json({ message: "Invalid Credentials!" });

        // GENERATE COOKIE TOKEN AND SEND TO THE USER

        // res.setHeader("Set-Cookie", "test=" + "myValue").json("success")
        const age = 1000 * 60 * 60 * 24 * 7;

        const token = jwt.sign(
            {
                id: user.id,
                isAdmin: false,
            },
            process.env.JWT_SECRET_KEY,
            { expiresIn: "7d", algorithm: "HS256" }
        );

        const {
            password: userPassword,
            revision: internalRevision,
            ...userInfo
        } = user;

        // res.status(200).json({
        //     token,
        //     userInfo,
        // });

        res.cookie("token", token, {
            ...cookieOptions(),
            maxAge: age,
        })
            .status(200)
            .json(userInfo);

    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Failed to login!" });
    }
};






export const logout = (req, res) => {
    //db operations
    res.clearCookie("token", cookieOptions()).status(200).json({ message: "Logout Successfully!" })
}

export const socketTicket = (req, res) => {
    const secret = process.env.SOCKET_SIGNING_SECRET;

    if (!secret || Buffer.byteLength(secret) < 32) {
        return res.status(503).json({
            message: "Messaging service unavailable"
        });
    }

    const ticket = jwt.sign(
        {
            sub: req.userId,
            purpose: "socket-connect",
        },
        secret,
        {
            algorithm: "HS256",
            audience: "reactestate-socket",
            issuer: "reactestate-api",
            expiresIn: "5m",
        }
    );

    res.set("Cache-Control", "no-store");
    return res.status(200).json({ ticket });
};
