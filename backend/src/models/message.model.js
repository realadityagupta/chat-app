import mongoose from "mongoose";
const messageSchema=new mongoose.Schema({
    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        required:true,
        ref:"User",
    },
    
    receiverId: {
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required: true,
    },
    text: {
     type:String, // require isliye nhi ky apta user sirf text bhejna chahata hho ya sirf image
    },

    image:{
        type:String,
    },
},{timestamps: true});
const Message= mongoose.model("Message",messageSchema);  // same jaise mongoose user mien bnanya waise hee 
export default Message;