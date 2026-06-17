import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

import { app } from "./app.js";
import { connectDB } from "./db/database.js";

connectDB()
    .then(() => {
        app.listen(process.env.PORT || 8000, () => {
            console.log(`server running on port ${process.env.PORT || 8000}`);
        });
    })
    .catch((error) => {
        console.log("Error in connecting to database", error);
    });
