import jwt from "jsonwebtoken"
import { ApiError } from "../utils/apiError.js"
import { User } from "../models/user.model.js"
import { StatusCodes } from "http-status-codes"

const verifyJwt=async(req,res,next)=>{
    try {
        const token=req.cookies?.access_token||req.header("Authorization")?.replace("Bearer ","")
        if (!token) {
            throw new ApiError(StatusCodes.UNAUTHORIZED,"Unauthorized request .token not found.")
        }
        const decoded_token=jwt.verify(token,process.env.ACCESS_TOKEN_SECRET)
        const user=await User.findById(decoded_token._id).select("-password -refresh_token")
        if (!user) {
            throw new ApiError(StatusCodes.BAD_REQUEST,"Invalid access token")
        }
        if (user.status === "inactive") {
            throw new ApiError(StatusCodes.FORBIDDEN, "Account is inactive")
        }
        req.user=user
        next()
    } catch (error) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, error.message || "invalid access token")
    }
}

export {verifyJwt}