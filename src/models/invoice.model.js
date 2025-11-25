
import mongoose from "mongoose";

const invoiceSchema=new mongoose.Schema(
    {
        customerId:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Customer"
        },
        totalAmount:{
            type:Number,
            required:true
        },
        totalTilesSold:{
            type:Number,
            required:true 
        },
        createdBy:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"User"
        }
    },
    {timestamps:true}
)


export const Invoice=mongoose.model("Invoice",invoiceSchema)