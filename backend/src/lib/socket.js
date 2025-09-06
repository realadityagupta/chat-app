import {Server} from 'socket.io';
import http from 'http';
import express from 'express';

const app = express();
const server= http.createServer(app);

const io= new Server(server,{
    cors:{
        origin:["http://localhost:5173"],
    },
});

const userSocketMap={}; // used to store online users by {socketID:userID}

export function getReceiverSocketId(userId){
  return userSocketMap[userId];
}

io.on("connection",(socket)=>{
  console.log("A user is connected",socket.id);     // this whole trying too listen from in real time{listening for any connection }

  const userId=socket.handshake.query.userId;
  if(userId) userSocketMap[userId]=socket.id;

  //io.emit is used to broadcast to all the connected clients
  io.emit("getOnlineUsers",Object.keys(userSocketMap)); //as a key store kiya hein map se 


  socket.on("disconnect",()=>{
    console.log("A user is disconnected",socket.id);
    delete userSocketMap[userId];
     io.emit("getOnlineUsers",Object.keys(userSocketMap)); // sabko bta dia kee user disconebted hein 
  });
});

export {io, app,server}