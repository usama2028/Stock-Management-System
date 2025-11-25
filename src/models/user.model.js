import mongoose from "mongoose";
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken";

const userSchema=new mongoose.Schema(
    {
        username:{
            type:String,
            required:true,
            trim:true
        },
        email:{
            type:String,
            required:true,
            unique:true,
            trim:true,
            lowercase:true
        },
        password:{
            type:String,
            required:[true,"password is required"],
        },
        role:{
            type:String,
            enum:["admin","staff"],
            default:"staff"
        },
        status:{
            type:String,
            enum:["active", "inactive"],
            default:"active"
        },
        refresh_token:{
            type:String,
        }
    },{timestamps:true}
)

userSchema.pre("save",async function(next) {
    if (!this.isModified("password")) {
        return next()
    }
    this.password=await bcrypt.hash(this.password,10)
        return next()
})

userSchema.methods.isPasswordCorrect=async function(password){
    return await bcrypt.compare(password,this.password)
}

userSchema.methods.generateAccessToken=function(){
    return jwt.sign({
        _id:this._id,
        name:this.username,
        role:this.role
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
        expiresIn:process.env.ACCESS_TOKEN_EXPIRE_TIME
    }
)}

userSchema.methods.generateRefreshToken=function(){
    return jwt.sign(
        {
            _id:this._id
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn:process.env.REFRESH_TOKEN_EXPIRE_TIME
        }
    )
}

export const User = mongoose.model("User",userSchema)


// node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"