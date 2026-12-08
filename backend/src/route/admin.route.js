import express from "express";
import 
    authMiddleware,{
    adminMiddleware,
    // shopownerMiddleware,
    userMiddleware,
    // adminUserMiddleware
} from "../middleware/auth.middleware.js";
import { adminRegister, adminLogin, getCurrentAdmin, adminLogout, getAllUser } from "../controller/admin.controller.js";
// import { adminMiddleware } from "../middleware/admin.middleware.js";
const route = express.Router();

route.post("/register", adminRegister);
route.post("/login",adminMiddleware, adminLogin);
route.get("/me", adminMiddleware, getCurrentAdmin);
route.post("/logout", adminLogout);
route.get("/alluser",adminMiddleware, authMiddleware, getAllUser);

export default route;