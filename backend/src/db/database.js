import mongoose from "mongoose";
import { db_name } from "../constants.js";

const buildMongoUri = () => {
    if (process.env.MONGODB_URI?.trim()) {
        return process.env.MONGODB_URI.trim();
    }

    const baseUrl = process.env.MONGODB_URL?.trim();
    if (!baseUrl) {
        throw new Error(
            "MONGODB_URL is not set. Create a .env file in the backend folder (see .env.example)."
        );
    }

    const normalized = baseUrl.replace(/\/+$/, "");

    // URL already includes a database name — don't append again
    const hasDbInPath = /^mongodb(\+srv)?:\/\/[^/]+\/[^/?]+/.test(normalized);
    if (hasDbInPath) {
        return normalized;
    }

    return `${normalized}/${db_name}`;
};

const connectDB = async () => {
    try {
        const uri = buildMongoUri();
        const connectionInstance = await mongoose.connect(uri);
        console.log(
            `\n Database connected successfully. DB: ${connectionInstance.connection.name}`
        );
    } catch (error) {
        console.log("Database connection failed.", error.message);
        process.exit(1);
    }
};

export { connectDB };
