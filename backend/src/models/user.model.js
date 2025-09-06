import mongoose from "mongoose";
 
const userSchema=new mongoose.Schema(
   {  
    email: {
        type: String,
        required:true,
        unique:true,
    },
    fullName: {
     type:String,
     required:true,
    },
    password:{
    type:String,
    required:true,
    minlength:6,
    },

    profile: {
        type:String,
        default:"",
    },
   },{timestamps:true}
);

const User=mongoose.model("User",userSchema);   // User aise hee dena capitalize karke .model() mien because woh baad m convert ho jata hei and also in Singular
// mongoose users naam se bna dega collection 
export default User;