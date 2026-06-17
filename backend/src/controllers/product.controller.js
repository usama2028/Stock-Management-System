
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { Product } from "../models/product.model.js";
import { StatusCodes } from "http-status-codes";

const createProduct=asyncHandler(async(req,res)=>{
    const {name,sku,pricePerTile}=req.body
    if (!name || !sku || !pricePerTile) {
        throw new ApiError(StatusCodes.BAD_REQUEST,"Missing required fields")
    }
    const new_product=await Product.create({
        name,
        sku,
        boxSize:req.body.boxSize||8,
        stockInTiles:req.body.stockInTiles||0,
        pricePerTile
    })
    return res.status(StatusCodes.CREATED).json(
        new ApiResponse(StatusCodes.CREATED,new_product,"Product created successfully.")
    )
})

const getProducts=asyncHandler(async(req,res)=>{
    let {page=1,limit=10,search}=req.query
    page=parseInt(page)
    limit=parseInt(limit)
    const filter={}
    if (search) {
        filter.$or=[
            {name:{$regex:search,$options:"i"}},
            {sku:{$regex:search,$options:"i"}}
        ]
    }
    const totalProducts=await Product.countDocuments(filter)
    const products=await Product.find(filter).limit(limit).skip((page-1)*limit).sort({"createdAt":-1})
    return res.status(StatusCodes.OK).json(
        new ApiResponse(StatusCodes.OK,
            {
            products,
            currentPage:page,
            totalProducts,
            totalPages:Math.ceil(totalProducts/limit)
        },
        "Products fetched successfully.")
    )
})

const getProductById=asyncHandler(async(req,res)=>{
    const {productId}=req.params
    if (!productId) {
        throw new ApiError(StatusCodes.BAD_REQUEST,"ProductId is required.")
    }
    const product=await Product.findById(productId)
    if (!product) {
        throw new ApiError(StatusCodes.NOT_FOUND,"product not found")
    }
    return res.status(StatusCodes.OK).json(
        new ApiResponse(StatusCodes.OK,product,"Product fetched successfully.")
    )
})

const updateProduct=asyncHandler(async(req,res)=>{
    const {productId}=req.params
    if (!productId) {
        throw new ApiError(StatusCodes.BAD_REQUEST,"ProductId is required.")
    }
    const product=await Product.findById(productId)
    if (!product) {
        throw new ApiError(StatusCodes.NOT_FOUND,"Product not found")
    }
    if (req.body.name) product.name = req.body.name
    if (req.body.pricePerTile !== undefined) product.pricePerTile = req.body.pricePerTile
    if (req.body.boxSize !== undefined) product.boxSize = req.body.boxSize
    await product.save()
    return res.status(StatusCodes.OK).json(
        new ApiResponse(StatusCodes.OK,product,"Product updated successfully.")
    )
})

const deleteProduct=asyncHandler(async(req,res)=>{
    const {productId}=req.params
    if (!productId) {
        throw new ApiError(StatusCodes.BAD_REQUEST,"ProductId is required.")
    }
    const product=await Product.findById(productId)
    if (!product) {
        throw new ApiError(StatusCodes.NOT_FOUND,"Product not found")
    }
    await product.deleteOne()
    return res.status(StatusCodes.OK).json(
        new ApiResponse(StatusCodes.OK,{},"product deleted successfully.")
    )
})

export {
    createProduct,
    getProductById,
    getProducts,
    deleteProduct,
    updateProduct
}