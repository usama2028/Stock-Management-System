
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { CREATED, StatusCodes } from "http-status-codes";
import { ApiResponse } from "../utils/apiResponse.js";
import { Stock } from "../models/stockLog.model.js";
import { Product } from "../models/product.model.js";
import mongoose from "mongoose";

const addStockLog=asyncHandler(async(req,res)=>{
    const {productId}=req.params
    if (!productId) {
        throw new ApiError(StatusCodes.BAD_REQUEST,"productId is required")
    }
    if (!mongoose.Types.ObjectId.isValid(productId)) {
        throw new ApiError(StatusCodes.BAD_REQUEST,"Invalid productId")
    }
    const product=await Product.findById(productId)
    if (!product) {
        throw new ApiError(StatusCodes.NOT_FOUND,"Product not found")
    }
    const {boxes=0,tiles=0,type="IN"}=req.body
    const totalTiles=boxes*product.boxSize+tiles

    product.stockInTiles += totalTiles
    await product.save()

    const stockLog=await Stock.create({
        productId,
        type,
        boxes,
        tiles,
        totalTiles,
        createdBy:req.user._id
    })
    
    const response=await Stock.findById(stockLog._id).populate("productId","name sku pricePerTile stockInTile")
    return res.status(StatusCodes.CREATED).json(
        new ApiResponse(StatusCodes.CREATED,response,"Stock log created successfully.")
    )

})

const removeStock=asyncHandler(async(req,res)=>{
    const {productId}=req.params
    if (!productId) {
        throw new ApiError(StatusCodes.BAD_REQUEST,"ProductId is required")
    }
    if (!mongoose.Types.ObjectId.isValid(productId)) {
        throw new ApiError(StatusCodes.BAD_REQUEST,"Invalid ProductId")
    }
    const product=await Product.findById(productId)
    if (!product) {
        throw new ApiError(StatusCodes.BAD_REQUEST,"Product not found")
    }

    const {boxes=0,tiles=0,type="OUT"}=req.body
    
    const totalTiles=(boxes*product.boxSize)+tiles
    if (product.stockInTiles<totalTiles){
        return res.status(StatusCodes.OK).json(
            new ApiResponse(StatusCodes.OK,{},"Stock InAvailable")
        )
    }

    product.stockInTiles -= totalTiles
    product.save()

    const stockOutLog=await Stock.create({
        productId,
        type,
        boxes,
        tiles,
        totalTiles,
        createdBy:req.user._id
    })
    const response=await Stock.findById(stockOutLog._id)
    .populate("productId","name sku pricePerTile stockInTiles")
    return res.status(StatusCodes.OK).json(
        new ApiResponse(StatusCodes.OK,response,"stock out successfully.")
    )

})

const getStockLogs=asyncHandler(async(req,res)=>{
    const stocks=await Stock.find({}).populate("name","sku","pricePerTile","stock")
    return res.status(StatusCodes.OK).json(
        new ApiResponse(StatusCodes.OK,stocks,"Stock logs fetched successfully.")
    )
})





export {
    addStockLog,
    removeStock,
    getStockLogs,
}