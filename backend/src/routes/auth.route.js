import express from 'express';
import { checkAuth, login, logout, signup, updateProfile } from '../controllers/auth.controller.js';  // because type module hein isliey .js ko lana pad raha hein 
import { protectRoute } from '../middleware/auth.middleware.js';

const router= express.Router();

router.post("/signup",signup);

router.post("/login",login);

router.post("/logout",logout);

router.put("/update-profile", protectRoute , updateProfile); // protect route actually check karega aagr ussr authenticated hein tabhi updateProfile call ho 
// middlware bnana padega
router.get("/check", protectRoute, checkAuth); // cjeck karne ke liye // whenver we refresh the page 
export default router;