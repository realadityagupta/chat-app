import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";

export const useChatStore=create((set,get)=>({
messages:[], // sidebar mein se kisi user ko slect karenge kee woh message dekh paye , LOading wait karne tak ka state hein 
users:[],
selectedUser:null, // sidebar mein sabhi users hein toh unme se select karenge
isUsersLoading:false,
isMessagesLoading:false,


getUsers:async()=>{
    set({isUsersLoading: true});
    try{
    const res= await axiosInstance.get("/messages/users");
    set({users:res.data});
    }
    catch(error){
        toast.error(error.response.data.message);
        console.log("getUsers error",error.message);
    }
    finally{
        set({isUsersLoading:false});
    }
  },

  getMessages:async(userId)=>{
   set({isMessagesLoading:true});
   try{
    const res= await axiosInstance.get(`messages/${userId}`);
    set({messages:res.data});
   }catch(error){
      toast.error(error.response.data.message);
      console.log("getMessages",error.message);
   }
   finally{
    set({isMessagesLoading:false});
   }

  },

  sendMessage: async (messageData) => {
    try {
    const { selectedUser, messages } = get();
      const res = await axiosInstance.post(`/messages/send/${selectedUser._id}`, messageData);
      set({ messages: [...messages, res.data] });
    } catch (error) {
      toast.error(error.response.data.message);
    }
  },

  subscribeToMessages:()=>{    // basically update krna h message ko realtime mein 
    const {selectedUser}=get();
    if(!selectedUser) return ;

    const socket = useAuthStore.getState().socket; // with the help from zustand authstore se managa lia socket ko 
    socket.on("newMessage",(newMessage)=>{
       const isMessageSentFromSelectedUser = newMessage.senderId === selectedUser._id;
      if (!isMessageSentFromSelectedUser) return;   // realtime mein message karte waqt change kar dia user toh message us user ko hee jana chahye 

      set({messages:[...get().messages,newMessage],}); // purane message k sath apppned kar dia
    });
  },

  unsubscribeFromMessages:()=>{
   const socket = useAuthStore.getState().socket;
   socket.off("newMessage");
  },

 setSelectedUser: (selectedUser) => set({ selectedUser }), // let user select the user from sidebar whom they want 
  
}))