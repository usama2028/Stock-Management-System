import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { StatusCodes } from "http-status-codes";
import { Product } from "../models/product.model.js";
import { Customer } from "../models/customer.model.js";
import { Invoice } from "../models/invoice.model.js";
import { Stock } from "../models/stockLog.model.js";

const getDashboardStats = asyncHandler(async (req, res) => {
    const [totalProducts, totalCustomers, totalInvoices, products, recentInvoices, recentStockLogs] =
        await Promise.all([
            Product.countDocuments(),
            Customer.countDocuments(),
            Invoice.countDocuments(),
            Product.find().select("name sku stockInTiles boxSize pricePerTile"),
            Invoice.find()
                .sort({ createdAt: -1 })
                .limit(5)
                .populate("customerId", "name phone_number"),
            Stock.find()
                .sort({ createdAt: -1 })
                .limit(8)
                .populate("productId", "name sku")
                .populate("createdBy", "username"),
        ]);

    const totalStockTiles = products.reduce((sum, p) => sum + p.stockInTiles, 0);
    const inventoryValue = products.reduce(
        (sum, p) => sum + p.stockInTiles * p.pricePerTile,
        0
    );
    const lowStockProducts = products
        .filter((p) => p.stockInTiles < p.boxSize * 2)
        .map((p) => ({
            _id: p._id,
            name: p.name,
            sku: p.sku,
            stockInTiles: p.stockInTiles,
            stockInBoxes: Math.floor(p.stockInTiles / p.boxSize),
            extraTiles: p.stockInTiles % p.boxSize,
        }));

    const invoiceStats = await Invoice.aggregate([
        {
            $group: {
                _id: null,
                totalRevenue: { $sum: "$totalAmount" },
                totalTilesSold: { $sum: "$totalTilesSold" },
            },
        },
    ]);

    return res.status(StatusCodes.OK).json(
        new ApiResponse(
            StatusCodes.OK,
            {
                totalProducts,
                totalCustomers,
                totalInvoices,
                totalStockTiles,
                inventoryValue,
                totalRevenue: invoiceStats[0]?.totalRevenue || 0,
                totalTilesSold: invoiceStats[0]?.totalTilesSold || 0,
                lowStockProducts,
                recentInvoices,
                recentStockLogs,
            },
            "Dashboard stats fetched successfully."
        )
    );
});

export { getDashboardStats };
