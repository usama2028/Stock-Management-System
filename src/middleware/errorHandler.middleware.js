import { ApiError } from "../utils/apiError.js";

const errorHandler=(err,req,res,next)=>{
    if (!(err instanceof ApiError)) {
        return res.status(err.statusCode||500).json({
           message:err.message||"something went wrong",
           stack:process.env.NODE_ENV==="development"?err.stack:null
        })
    }
    return res.status(err.statusCode).json({
        statusCode:err.statusCode,
        success:err.success,
        data:err.data,
        errors:err.errors,
        message:err.message,
        stack:process.env.NODE_ENV==="development"?err.stack:null
    })
}

export {errorHandler}