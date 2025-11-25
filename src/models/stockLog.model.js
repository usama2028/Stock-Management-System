
import mongoose from "mongoose";

const stockShema= new mongoose.Schema(
    {
        productId:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Product"
        },
        type:{
            type:String,
            enum:["IN","OUT"],
            default:"IN"
        },
        boxes:{
            type:Number,
            default:0
        },
        tiles:{
            type:Number,
            default:0
        },
        totalTiles:{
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

export const Stock=mongoose.model("Stock",stockShema)