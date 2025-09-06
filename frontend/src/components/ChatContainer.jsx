import React, { useEffect } from 'react'
import { useChatStore } from '../store/useChatStore'
import MessageInput from './MessageInput';
import ChatHeader from './ChatHeader';
import MessageSkeleton from './Skeletons/MessageSkeleton';


import { useAuthStore } from "../store/useAuthStore";
import { formatMessageTime } from "../lib/utils";
import { useRef } from 'react';


const ChatContainer=()=>{
 const {authUser}= useAuthStore();
  const messageEndRef=useRef(null);
  const {selectedUser,getMessages,isMessagesLoading,messages,subscribeToMessages,unsubscribeFromMessages}=useChatStore();

  useEffect(()=>{
    getMessages(selectedUser._id);
    subscribeToMessages();
    return()=>unsubscribeFromMessages();  // optimise kiya bs kee end mein unsscribe bhi ho jayein 
  },[selectedUser._id,getMessages,subscribeToMessages,unsubscribeFromMessages]);   // as getMEssages wala functin apne parameter mein user id leta haein toh usme pass kar diya slecetd user ka 
  
 useEffect(() => {
    if (messageEndRef.current && messages) {
      messageEndRef.current.scrollIntoView({ behavior: "smooth" });  // smoothly latest message tak screen jayein mtlb end mein 
    }
  }, [messages]);

  if(isMessagesLoading){ return( // jab message loading state meinhoga tab kya dikhega user koi , toh usse skeleton dikhega
  <div className='flex-1 flex overflow-auto flex-col'>
   <ChatHeader/>
   <MessageSkeleton/> 
   <MessageInput/>
  </div>
  );
}
  return (
    <div className='flex-1 flex flex-col overflow-auto'>
      <ChatHeader/>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message._id}
            className={`chat ${message.senderId === authUser._id ? "chat-end" : "chat-start"}`}
             ref={messageEndRef}
          >
            <div className=" chat-image avatar">
              <div className="size-10 rounded-full border">
                <img
                  src={
                    message.senderId === authUser._id
                      ? authUser.profile || "/avatar.png"
                      : selectedUser.profile || "/avatar.png"
                  }
                  alt="profile pic"
                />
              </div>
            </div>
            <div className="chat-header mb-1">
              <time className="text-xs opacity-50 ml-1">
                {formatMessageTime(message.createdAt)}
              </time>
            </div>
            <div className="chat-bubble flex flex-col">
              {message.image && (
                <img
                  src={message.image}
                  alt="Attachment"
                  className="sm:max-w-[200px] rounded-md mb-2"
                />
              )}
              {message.text && <p>{message.text}</p>}
            </div>
          </div>
        ))}
      </div>

      <MessageInput/>
    </div>
  )
}

export default ChatContainer
