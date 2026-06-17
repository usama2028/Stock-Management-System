
import mongoose from "mongoose";

const ProductSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    sku:{
        type:String,
        required:true,
        unique:true
    },
    boxSize:{
        type:Number,
        default:8
    },
    stockInTiles:{
        type:Number,
        default:0
    },
    pricePerTile:{
        type:Number,
        required:true
    }},
    {timestamps:true}
)

ProductSchema.virtual("stockInBoxes").get(function(){
    return Math.floor(this.stockInTiles/this.boxSize)
})

ProductSchema.virtual("extraTiles").get(function(){
    return this.stockInTiles%this.boxSize
})

ProductSchema.set("toJSON", { virtuals: true });
ProductSchema.set("toObject", { virtuals: true });

export const Product=mongoose.model('Product',ProductSchema);