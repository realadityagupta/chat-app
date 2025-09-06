import cloudinary from "../lib/cloudinary.js";
import { getReceiverSocketId, io} from "../lib/socket.js";
import Message from "../models/message.model.js";
import User from "../models/user.model.js";

export const getUsersForSidebar=async(req,res)=>{
try{
const loggedInUser = req.user._id;

    // Fetch logged-in user
    const me = await User.findById(loggedInUser).select("-password");

    // Replace your name with "YOU"
    const meForSidebar = {
      ...me.toObject(), // convert Mongoose doc to plain object
      fullName: "YOU",
    };

    // Fetch all other users
    const allOtherUsers = await User.find({ _id: { $ne: loggedInUser } })
      .select("-password");

    // Separate seed users vs new users
    const seedEmails = [
      "daniel.rodriguez@example.com",
      "henry.jackson@example.com",
       "isabella.brown@example.com",
       "ava.wilson@example.com",
       "emma.thompson@example.com",
       "olivia.miller@example.com",
       "sophia.davis@example.com", 
       "mia.johnson@example.com",
       "charlotte.williams@example.com",
       "amelia.garcia@example.com",
        "james.anderson@example.com",
        "william.clark@example.com",
        "benjamin.taylor@example.com", 
        "lucas.moore@example.com",
        "alexander.martin@example.com",
    ];

    const newUsers = allOtherUsers.filter(u => !seedEmails.includes(u.email));
    const seedUsers = allOtherUsers.filter(u => seedEmails.includes(u.email));

 // Sort new users by newest first
    newUsers.sort((a, b) => b._id.getTimestamp() - a._id.getTimestamp());

    // Combine: YOU → new users → seed users
    const users = [meForSidebar, ...newUsers, ...seedUsers];

    res.status(200).json(users);
}
catch(error){
console.log("error in getUserForSidebar",error.message);
res.status(500).json({message:"Internal Server Error"});
}
}

export const getMessages=async(req,res)=>{
    try{
       // 1. Extract the user you want to chat with from request params
    const { id: userToChatId } = req.params;

    // 2. Get my (logged-in) user ID from request (set earlier by auth middleware)
    const myId = req.user._id;

    // 3. Query the database for all messages where:
    //    - I sent a message to them OR
    //    - They sent a message to me
    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: userToChatId },
        { senderId: userToChatId, receiverId: myId },
      ],
    });
    res.status(200).json(messages);

    }catch(error){
  console.log("error in getMessages",error.message);
res.status(500).json({message:"Internal Server Error"});
    }
}

export const sendMessage=async(req,res)=>{
    try{
   const {id:receiverId}=req.params;
   const {text, image}= req.body;
   const senderId= req.user._id;

   let imageUrl;
   if(image){
    // upload image on cloudinary then whana se nikal lenge 
    const uploadResponse =await cloudinary.uploader.upload(image);
    imageUrl= uploadResponse.secure_url
   }

   const newMessage= new Message({
   senderId,
   receiverId,
   text,
   image:imageUrl,
   })

   await newMessage.save(); 
   
   const receiverSocketId=getReceiverSocketId(receiverId);  // realtime communication using socket as recieverSoceketid bna ke bs usko message broadcast kar rahei hein 
   if(receiverSocketId){
    io.to(receiverSocketId).emit("newMessage",newMessage);
   }
   
   res.status(201).json(newMessage);

    }catch(error){
  console.log("error in sendMessage", error.message);
  res.status(500).json({message:"Intenal Server Error"});
    }
}