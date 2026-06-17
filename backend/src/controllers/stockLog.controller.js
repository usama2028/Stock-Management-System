
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { StatusCodes } from "http-status-codes";
import { ApiResponse } from "../utils/apiResponse.js";
import { Stock } from "../models/stockLog.model.js";
import { Product } from "../models/product.model.js";
import mongoose from "mongoose";

const addStockLog = asyncHandler(async (req, res) => {
    const { productId } = req.params;
    if (!productId) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "productId is required");
    }
    if (!mongoose.Types.ObjectId.isValid(productId)) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid productId");
    }
    const product = await Product.findById(productId);
    if (!product) {
        throw new ApiError(StatusCodes.NOT_FOUND, "Product not found");
    }

    const { boxes = 0, tiles = 0 } = req.body;
    const totalTiles = boxes * product.boxSize + tiles;

    if (totalTiles <= 0) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Stock quantity must be greater than zero");
    }

    product.stockInTiles += totalTiles;
    await product.save();

    const stockLog = await Stock.create({
        productId,
        type: "IN",
        boxes,
        tiles,
        totalTiles,
        createdBy: req.user._id,
    });

    const response = await Stock.findById(stockLog._id)
        .populate("productId", "name sku pricePerTile stockInTiles boxSize")
        .populate("createdBy", "username email");

    return res.status(StatusCodes.CREATED).json(
        new ApiResponse(StatusCodes.CREATED, response, "Stock added successfully.")
    );
});

const removeStock = asyncHandler(async (req, res) => {
    const { productId } = req.params;
    if (!productId) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "ProductId is required");
    }
    if (!mongoose.Types.ObjectId.isValid(productId)) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid ProductId");
    }
    const product = await Product.findById(productId);
    if (!product) {
        throw new ApiError(StatusCodes.NOT_FOUND, "Product not found");
    }

    const { boxes = 0, tiles = 0 } = req.body;
    const totalTiles = boxes * product.boxSize + tiles;

    if (totalTiles <= 0) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Stock quantity must be greater than zero");
    }

    if (product.stockInTiles < totalTiles) {
        throw new ApiError(
            StatusCodes.BAD_REQUEST,
            `Insufficient stock. Available: ${product.stockInTiles} tiles`
        );
    }

    product.stockInTiles -= totalTiles;
    await product.save();

    const stockOutLog = await Stock.create({
        productId,
        type: "OUT",
        boxes,
        tiles,
        totalTiles,
        createdBy: req.user._id,
    });

    const response = await Stock.findById(stockOutLog._id)
        .populate("productId", "name sku pricePerTile stockInTiles boxSize")
        .populate("createdBy", "username email");

    return res.status(StatusCodes.OK).json(
        new ApiResponse(StatusCodes.OK, response, "Stock removed successfully.")
    );
});

const getStockLogs = asyncHandler(async (req, res) => {
    let { page = 1, limit = 20, type } = req.query;
    page = parseInt(page);
    limit = parseInt(limit);

    const filter = {};
    if (type && ["IN", "OUT"].includes(type)) {
        filter.type = type;
    }

    const total = await Stock.countDocuments(filter);
    const stocks = await Stock.find(filter)
        .populate("productId", "name sku pricePerTile stockInTiles boxSize")
        .populate("createdBy", "username email")
        .sort({ createdAt: -1 })
        .limit(limit)
        .skip((page - 1) * limit);

    return res.status(StatusCodes.OK).json(
        new ApiResponse(
            StatusCodes.OK,
            {
                stocks,
                currentPage: page,
                total,
                totalPages: Math.ceil(total / limit),
            },
            "Stock logs fetched successfully."
        )
    );
});

export {
    addStockLog,
    removeStock,
    getStockLogs,
};
