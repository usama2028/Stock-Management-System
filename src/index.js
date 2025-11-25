import dotenv from"dotenv"
dotenv.config({
    path:"./.env"
})
import {app} from "./app.js"
import { connectDB } from "./db/database.js"

connectDB()
.then(()=>{
    app.listen(process.env.PORT||8000,()=>{
        console.log(`server running on port ${process.env.PORT||8000}`)
    })
})
.catch((error)=>{
    console.log("Error in connecting to database",error)
})