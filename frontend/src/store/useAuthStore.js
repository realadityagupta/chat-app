import {create} from 'zustand';
import { axiosInstance } from '../lib/axios.js';
import toast from 'react-hot-toast';
import io from "socket.io-client";


const BASE_URL = import.meta.env.MODE === "development" ? "http://localhost:5001" : "/";
export const useAuthStore=create((set,get)=>({
    authUser:null,
    isLoggingIn: false,
    isSigningUp: false,
    isUpdatingProfile: false,
    onlineUsers:[],
    socket:null, //state to be used in connectSocket func
    isCheckingAuth: true,

    checkAuth: async()=>{
        try{
        const res = await axiosInstance.get("/auth/check");

        set({authUser: res.data});
        get().connectSocket(); // baar bar check kareg toh connect socket ko bhhi dhundega
        }catch(error){
        console.log("Error in CheckAuth", error.message);
        set({authUser:null});
        }
        finally{
            set({isCheckingAuth:false});
        }
    },

    signup: async(data)=>{   // jaise agar pehle wala hee sigin kar raha hoga toh usse direct andar bhej denge 
     set({isSigningUp:true});
     try{
     const res= await axiosInstance.post("/auth/signup",data);
     set({authUser:res.data}); // immediately authenticate kar dia 
     toast.success("Account created successfully");
     
     get().connectSocket(); // as signuo mein bhi connect karna padega

     }catch(error){
        console.log("signup Error : ", error.message);
        toast.error(error.response.data.message);
     }
     finally{
        set({isSigningUp: false});
     }
    },

    login: async(data)=>{
     set({isLoggingIn: true});
    try{
    const res=await axiosInstance.post("/auth/login",data);
    set({authUser:res.data});
    console.log("login function error", error.message);
    toast.success("Logged In Successfully ")

    // login hote hee socketio se connect karna padta hein 
    get().connectSocket();


    }catch(error){
    toast.error(error.response.data.message)
    }
    finally{
        set({isLoggingIn:false});
    }
    },

    logout: async()=>{
    try{
    await axiosInstance.post("/auth/logout");
    set({authUser:null});
    toast.success("Logged Out Successfully");
    get().disconnectSocket(); // logout mein disconnect kar diya becasue htana bhi toh hein
    }
    catch(error){
    toast.error(error.response.data.message);
    }
    },
   
    updateProfile: async(data)=>{
    set({isUpdatingProfile: true});
    try{
    const res=await axiosInstance.put("/auth/update-profile",data);
    set({authUser:res.data});  // immedaitely authecticate kar dia
    toast.success("Profile Updated Successfully");
    }catch(error){
    toast.error(error.response.data.message);
    console.log("Error in updateProfile Function", error.message);
    }
    finally{
        set({isUpdatingProfile: false});
    }
    },

    connectSocket:()=>{
    const {authUser}=get(); // agr user hein tabhi warna nhi aur agr apehle se connected hei toh nhi
    if(!authUser || get().socket?.connected) return;
    const socket= io(BASE_URL,{
        query:{
            userId:authUser._id,
        }
    });
    socket.connect();

    set({socket:socket});  //updated the state

    socket.on("getOnlineUsers",(userIds)=>{
        set({onlineUsers:userIds});   // listen kia toh socekt.on ayga hee ayga aur usrids nikal li aur online users sare nikal liye
    });
    },
    disconnectSocket:()=>{
        if(get().socket?.connected) get().socket.disconnect();
    },
}));