import {asyncHandler} from "../utils/asyncHandler.js"
import {ApiError} from "../utils/apiError.js"
import {ApiResponse} from "../utils/apiResponse.js"
import { User } from "../models/user.model.js"
import jwt from "jsonwebtoken"
import { StatusCodes } from "http-status-codes"


const generateAccessAndRefreshToken=async(userId)=>{
    try {
        const user=await User.findById(userId)
        const access_token=user.generateAccessToken()
        const refresh_token=user.generateRefreshToken()

        user.refresh_token=refresh_token
        await user.save({validateBeforeSave:false})
        return {access_token,refresh_token}
    } catch (error) {
        throw new ApiError(StatusCodes.INTERNAL_SERVER_ERROR,"failed to generate access and refresh token.")
    }
}

const registerUser=asyncHandler(async(req,res)=>{
    const {username,email,password,role}=req.body
    if (!username||!email||!password||!role) {
        throw new ApiError(StatusCodes.BAD_REQUEST,"Missing Fields",[
            "username is required","email is required",
            "password is required","role is required."])
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        throw new ApiError(StatusCodes.BAD_REQUEST,"Invalid email format.")
    }
    const ExistingUser=await User.findOne({email:email})
    if (ExistingUser) {
        throw new ApiError(StatusCodes.BAD_REQUEST,"user already exist.")
    }
    const newUser=await User.create({
        username,
        email,
        password,
        role:role
    })
    const response=await User.findById(newUser._id).select("-password -refresh_token")
    return res.status(201).json(
        new ApiResponse(201,response,"user account created successfully.")
    )
})

const loginUser=asyncHandler(async(req,res)=>{
    const {email,password}=req.body
    if (!email||!password) {
        throw new ApiError(400,"Missing fields",["email is required","password is required"])
    }
    const user=await User.findOne({email:email})
    if (!user) {
        throw new ApiError(404,"user not found.")
    }
    const verifyPassword=await user.isPasswordCorrect(password)
    if (!verifyPassword) {
        throw new ApiError(400,"Invalid credietials")
    }
    const {access_token,refresh_token}=await generateAccessAndRefreshToken(user._id)

    const logedInUser=await User.findById(user._id).select("-password -refresh_token")

    const options={
        httpOnly:true,
        secure:true
    }

    return res.status(200)
    .cookie("access_token",access_token,options)
    .cookie("refresh_token",refresh_token,options)
    .json(
        new ApiResponse(
            200,
            logedInUser,
            "user logedIn successfully."
        )
    )
})

const logOutUser=asyncHandler(async(req,res)=>{
    await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set:{
                refresh_token:undefined
            }
        },
        {new:true}
    )
    const options={
        httpOnly:true,
        secure:true
    }
    return res.status(200)
    .clearCookie("access_token",options)
    .clearCookie("refresh_token",options)
    .json(
        new ApiResponse(200,{},"user logOut successfully.")
    )

})

const refreshAccessToken=asyncHandler(async(req,res)=>{
    try {
        const token=req.cookies?.refresh_token||req.body?.refresh_token
        if (!token) {
            throw new ApiError(401,"UnAuthorized request")
        }
        const decoded_token=jwt.verify(token,process.env.REFRESH_TOKEN_SECRET)
        const user=await User.findById(decoded_token._id)
        if (!user) {
            throw new ApiError(400,"Invalid refersh token")
        }
        if (user.refresh_token!==token) {
            throw new ApiError(400,"refresh_token expired or not matched.")
        }
        const {access_token,refresh_token}=await generateAccessAndRefreshToken(user._id)
    
        const options={
            httpOnly:true,
            secure:true
        }
        return res.status(200)
        .cookie("access_token",access_token,options)
        .cookie("refresh_token",refresh_token,options)
        .json(
            new ApiResponse(200,
                {
                    access_token:access_token,
                    refresh_token:refresh_token
                },
                "Access token refreshed successfully."
            )
        )
    } catch (error) {
        throw new ApiError(401,error?.message||"invalid access token")
    }

})

const changePassword=asyncHandler(async(req,res)=>{
    const {old_password,new_password}=req.body
    if (!old_password||!new_password) {
        throw new ApiError(400,"Missing fields",["old password is required","new password is required"])
    }
    const user=await User.findById(req.user._id)
    const verifyPassword=await user.isPasswordCorrect(old_password)
    if (!verifyPassword) {
        throw new ApiError(400,"password not matched")
    }
    user.password=new_password
    user.save()

    return res.status(200).json(
        new ApiResponse(200,{},"password updated successfully.")
    )
})

const getUserInfo=asyncHandler(async(req,res)=>{
    return res.status(200).json(
        new ApiResponse(200,req.user,"user Info fetch successfully.")
    )
})

const updateProfile=asyncHandler(async(req,res)=>{
    const {email,username,role}=req.body
    const user=await User.findById(req.user._id).select("-password -refresh_token")

    user.username=username||user.username
    user.email=email||user.email
    user.role=role||user.role
    await user.save()

    return res.status(200).json(
        new ApiResponse(200,user,"profile updated successfully.")
    )
})

const changeStatus=asyncHandler(async(req,res)=>{
    const user=await User.findById(req.user._id).select("-password -refresh_token")
    if (user.status==="active") {
        user.status="inactive"
        return res.status(200).json(
            new ApiResponse(200,user,"user status change successfully.")
        )
    }else{
        user.status="active"
        return res.status(200).json(
            new ApiResponse(200,user,"user status change successfully.")
        )
    }

})

const getUserById = asyncHandler(async(req,res)=>{
    const {userId}=req.params
    const user=await User.findById(userId).select("-password -refresh_token")
    if (!userId) {
        throw new ApiError(404,"user not found")
    }
    return res.status(200).json(
        new ApiResponse(200,user,"user fetched successfully.")
    )

})

export {
    registerUser,
    loginUser,
    logOutUser,
    refreshAccessToken,
    changePassword,
    getUserInfo,
    updateProfile,
    changeStatus,
    getUserById
}