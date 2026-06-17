import express from"express"
import cors from"cors"
import cookieParser from "cookie-parser"
import morgan from "morgan"
import { errorHandler } from "./middleware/errorHandler.middleware.js"
import { notFound } from "./middleware/notfound.middleware.js"
import helmet from "helmet"
import rateLimit from "express-rate-limit"

const app=express()


app.use(cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    credentials: true
}))

app.use(rateLimit({
    windowMs:10*60*1000,
    max:50,
    limit:50,
    message:"Too many requests from this IP, please try again after 10 minutes"
}))
app.use(helmet())
app.use(cookieParser())

app.use(express.json({limit:"50mb"}))
app.use(express.urlencoded({extended:true,limit:"50mb"}))
app.use(morgan("dev"))




import userRouter from "./routes/user.route.js"
import productRouter from "./routes/product.route.js"
import stockRouter from "./routes/stockLog.route.js"
import customerRouter from "./routes/customer.route.js"
import invoiceRouter from "./routes/invoice.route.js";
import dashboardRouter from "./routes/dashboard.route.js";


app.use("/api/v1/user",userRouter)
app.use("/api/v1/product",productRouter)
app.use("/api/v1/stock",stockRouter)
app.use("/api/v1/customer",customerRouter)
app.use("/api/v1/invoice", invoiceRouter);
app.use("/api/v1/dashboard", dashboardRouter);

app.use(notFound)
app.use(errorHandler)

export {app}
