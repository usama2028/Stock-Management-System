
import mongoose from "mongoose";

const invoiceItemSchema=new mongoose.Schema(
    {
        invoiceId:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Invoice",
            required:true
        },
        productId: {
            type:mongoose.Schema.Types.ObjectId,
            ref:"Product",
            required:true
        },
        boxes: {
            type:Number,
            default:0
        },
        tiles: {
            type:Number,
            default:0
        },
        totalTiles: {
            type:Number,   
            required:true
        },  
        pricePerTile: {
            type:Number,
            required:true
        },
        totalPrice: {
            type:Number,
            required:true
        }
    },{timestamps:true}
)

export const InvoiceItem=mongoose.model("InvoiceItem",invoiceItemSchema)