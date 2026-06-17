
import mongoose from "mongoose";
import { Invoice } from "../models/invoice.model.js";
import { InvoiceItem } from "../models/invoiceItem.model.js";
import { Product } from "../models/product.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { StatusCodes } from "http-status-codes";

const createInvoice = asyncHandler(async (req, res) => {
    const { customerId, items } = req.body;

    if (!customerId || !Array.isArray(items) || items.length === 0) {
        throw new ApiError(
            StatusCodes.BAD_REQUEST,
            "customerId and items[] are required."
        );
    }

    // Start Invoice Summary Calculations
    let invoiceTotalTiles = 0;
    let invoiceTotalAmount = 0;

    // This will store created invoice items
    const invoiceItemsArray = [];

    // Reduce Stock + Calculate Everything
    for (const element of items) {
        const product = await Product.findById(element.productId);

        if (!product) {
            throw new ApiError(StatusCodes.NOT_FOUND, "Product not found.");
        }

        // Total tiles customer is buying
        const boxes = element.boxes || 0;
        const tiles = element.tiles || 0;
        const totalTiles = boxes * product.boxSize + tiles;

        if (totalTiles <= 0) {
            throw new ApiError(StatusCodes.BAD_REQUEST, `Invalid quantity for product ${product.name}`);
        }

        if (product.stockInTiles < totalTiles) {
            throw new ApiError(
                StatusCodes.BAD_REQUEST,
                `Not enough stock for product ${product.name}`
            );
        }

        // Reduce product stock
        product.stockInTiles -= totalTiles;
        await product.save();

        const pricePerTile = product.pricePerTile;
        const totalPrice = pricePerTile * totalTiles;

        // Add to invoice summary
        invoiceTotalTiles += totalTiles;
        invoiceTotalAmount += totalPrice;

        // Push into array (We will save AFTER invoice is created)
        invoiceItemsArray.push({
            productId: element.productId,
            boxes,
            tiles,
            totalTiles,
            pricePerTile,
            totalPrice,
        });
    }

    // Create Invoice Summary
    const invoice = await Invoice.create({
        customerId,
        totalAmount: invoiceTotalAmount,
        totalTilesSold: invoiceTotalTiles,
        createdBy: req.user._id,
    });

    // Now create invoice items with invoiceId
    const createdInvoiceItems = [];

    for (const item of invoiceItemsArray) {
        const savedItem = await InvoiceItem.create({
            invoiceId: invoice._id,
            ...item
        });

        createdInvoiceItems.push(savedItem);
    }

    const response = {
        invoice,
        items: createdInvoiceItems
    };

    return res.status(StatusCodes.CREATED).json(
        new ApiResponse(
            StatusCodes.CREATED,
            response,
            "Invoice created successfully."
        )
    );
});

const getInvoiceById = asyncHandler(async (req, res) => {
    const { invoiceId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(invoiceId)) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid invoice ID");
    }

    const invoice = await Invoice.findById(invoiceId)
        .populate("customerId", "name phone_number address");

    if (!invoice) {
        throw new ApiError(StatusCodes.NOT_FOUND, "Invoice not found");
    }

    const invoiceItems = await InvoiceItem.find({ invoiceId })
        .populate("productId", "name sku boxSize pricePerTile");

    return res.status(StatusCodes.OK).json(
        new ApiResponse(
            StatusCodes.OK,
            { invoice, items: invoiceItems },
            "Invoice fetched successfully."
        )
    );
});


const getInvoices = asyncHandler(async (req, res) => {
    const invoices = await Invoice.find({})
        .populate("customerId", "name phone_number");

    return res.status(StatusCodes.OK).json(
        new ApiResponse(
            StatusCodes.OK,
            invoices,
            "Invoices fetched successfully."
        )
    );
});

export {
    createInvoice,
    getInvoiceById,
    getInvoices
}