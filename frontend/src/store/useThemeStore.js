// locally store karaynge use karne wale theme ko 
import { create } from "zustand"; 

export const useThemeStore=create((set)=>({
    theme:localStorage.getItem("chat-theme") || "coffee", // man lo initial state hien 
    setTheme:(theme)=>{
        localStorage.setItem("chat-theme",theme);  // yeh pur a function hin to manipulate the theme
        set({theme})
    },

}));