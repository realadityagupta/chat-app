import express from 'express';
import { protectRoute } from '../middleware/auth.middleware.js';
import { getMessages, getUsersForSidebar, sendMessage } from '../controllers/message.controller.js';


const router = express.Router();

router.get("/users", protectRoute, getUsersForSidebar); // jo side mein user dikhnege mesaage karne k liye 
router.get("/:id", protectRoute, getMessages); // yeh woh wala route hein jab user apne bnde par click kar uspar jyga to see mesggae
router.post("/send/:id", protectRoute, sendMessage);

export default router;