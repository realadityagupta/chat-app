import axios from 'axios';
 
export const axiosInstance=axios.create({
    baseURL: import.meta.env.MODE === "development" ? "http://localhost:5001/api" : "/api",  // jab frontend k liye request lana hoga bacjend se tab use hoga yeh 
    withCredentials:true, // let send cookies with every request , actually axios backend se api lane m amdad karta hine easily 
})