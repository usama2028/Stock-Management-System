
import { asyncHandler } from "../utils/asyncHandler.js";
import { StatusCodes } from "http-status-codes";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import {Customer} from "../models/customer.model.js"
import mongoose from "mongoose";

const addCustomer=asyncHandler(async(req,res)=>{
    const {name,phone_number,email="",address}=req.body
    if (!name||!phone_number||!address) {
        throw new ApiError(StatusCodes.BAD_REQUEST,"Missing required Fields")
    }
    const existingCustomer=await Customer.findOne({phone_number})
    if (existingCustomer) {
        throw new ApiError(StatusCodes.CONFLICT,"customer already exists with this phone number")
    }
    const customer=await Customer.create({
        name,phone_number,email,address
    })

    return res.status(StatusCodes.CREATED).json(
        new ApiResponse(StatusCodes.CREATED,customer,"customer added successfully.")
    )
})

const getCustomerById=asyncHandler(async(req,res)=>{
    const {customerId}=req.params;
    if (!customerId) {
        throw new ApiError(StatusCodes.BAD_REQUEST,"CustomerId is required.")
    }
    if (!mongoose.Types.ObjectId.isValid(customerId)) {
        throw new ApiError(StatusCodes.BAD_REQUEST,"InValid customer ID")
    }
    const customer=await Customer.findById(customerId)
    if (!customer) {
        throw new ApiError(StatusCodes.NOT_FOUND,"customer not found.")
    }
    return res.status(StatusCodes.OK).json(
        new ApiResponse(StatusCodes.OK,customer,"Customer fetched successfully.")
    )
})

const getCustomers=asyncHandler(async(req,res)=>{
    const customers=await Customer.find({})
    return res.status(StatusCodes.OK).json(
        new ApiResponse(StatusCodes.OK,customers,"customers fetched successfully.")
    )
})

const updateCustomer=asyncHandler(async(req,res)=>{
    const {customerId}=req.params;
    if (!customerId) {
        throw new ApiError(StatusCodes.BAD_REQUEST,"CustomerId is required.")
    }
    if (!mongoose.Types.ObjectId.isValid(customerId)) {
        throw new ApiError(StatusCodes.BAD_REQUEST,"InValid customer ID")
    }
    const {name,phone_number,email="",address}=req.body
    const customer=await Customer.findByIdAndUpdate(
        customerId,
        {
            $set:{
                name,phone_number,email,address
            }
        },
        {new:true}
    )
    if (!customer) {
        throw new ApiError(StatusCodes.NOT_FOUND,"customer not found")
    }
    return res.status(StatusCodes.OK).json(
        new ApiResponse(StatusCodes.OK,customer,"customer details updated successfully.")
    )
})


const deleteCustomer=asyncHandler(async(req,res)=>{
    const {customerId}=req.params;
    if (!customerId) {
        throw new ApiError(StatusCodes.BAD_REQUEST,"CustomerId is required.")
    }
    if (!mongoose.Types.ObjectId.isValid(customerId)) {
        throw new ApiError(StatusCodes.BAD_REQUEST,"InValid customer ID")
    }
    const customer=await Customer.findByIdAndDelete(customerId)
    if (!customer) {
        throw new ApiError(StatusCodes.NOT_FOUND,"customer not found")
    }
    return res.status(StatusCodes.OK).json(
        new ApiResponse(StatusCodes.OK,{},"customer deleted successfully.")
    )
})

export {
    addCustomer,
    getCustomerById,
    getCustomers,
    updateCustomer,
    deleteCustomer
}