
import mongoose from "mongoose";

const customerSchema=new mongoose.Schema(
    {
        name:{
            type:String,
            required:true
        },
        phone_number:{
            type:String,
            required:true,
            unique:true
        },
        email:{
            type:String,
            sparse:true,
            unique:true,
            lowercase:true,
        },
        address:{
            type:String,
            required:true
        }
    },
    {timestamps:true}
)

export const Customer=mongoose.model("Customer",customerSchema)