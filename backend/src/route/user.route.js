import express from "express";
import authMiddleware, { requireRole } from "../middleware/auth.middleware.js";
import { userMiddleware } from "../middleware/user.middleware.js"; ;
import { registerUser, userLogin, userLogout,updateProfile, getCurrentUser, getMyOrders } from "../controller/user.controller.js";



const route = express.Router();

route.post("/register", registerUser);
route.post("/login",userMiddleware, userLogin);
route.post("/logout", userLogout);
route.get("/me",userMiddleware, authMiddleware, requireRole("user"), getCurrentUser);
route.patch("/updateprofile/:id",userMiddleware, authMiddleware, requireRole("user"), updateProfile);
// route.get("/myorders", authMiddleware, requireRole("user"), getMyOrders);


export default route;