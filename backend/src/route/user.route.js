import express from "express";
import authMiddleware, {
  adminMiddleware,
  shopownerMiddleware,
  userMiddleware,
  adminUserMiddleware
} from "../middleware/auth.middleware.js";
import { registerUser, userLogin, userLogout,updateProfile, getCurrentUser, getMyOrders } from "../controller/user.controller.js";



const route = express.Router();

route.post("/register", registerUser);
route.post("/login", userLogin);
route.post("/logout", userLogout);
route.get("/me", authMiddleware, adminMiddleware, userMiddleware, getCurrentUser);
route.patch("/updateprofile/:id", authMiddleware, userMiddleware, updateProfile);
route.get("/myorders", authMiddleware, userMiddleware, getMyOrders);


export default route;