import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';

export const protectRoute=async(req,res,next)=>{ // next kya karega kee protectRoute chlne k baad then updtaeProfile par call laga dega
try{
  const token = req.cookies.jwt;
  if(!token){
    return res.status(401).json({message:"Unauthorized- No Token Provided"});  // chcek kiya token aya ya nhi 
  }
   
  const decoded=jwt.verify(token,process.env.JWT_SECRET);
  if(!decoded){
    return res.status(401).json({message:"Unauthorised- Invalid Token"}); // check kiay token sahi ya nhi 
  }

  const user = await User.findById(decoded.userId).select("-password"); // mtlb decode value from jwt se userid nikal dia and then result de diya but 
 // usme password nhi diya beacuse fir authnetication acha nhi rahega kee client ke pass password pahuch gyi 


if(!user){
    return res.status(401).json({message:"User not Found"});
}
req.user= user;
next();
}
catch(error){
 console.log("update profile middleware error", error.message);
 res.status(500).json({message:"Internal Server Error"});
}
}