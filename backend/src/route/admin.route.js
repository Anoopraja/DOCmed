import express from "express";
import authMiddleware, { adminMiddleware } from "../middleware/auth.middleware.js";
import { adminRegister, adminLogin, getCurrentAdmin, adminLogout, getAllUser } from "../controller/admin.controller.js";
const route = express.Router();

route.post("/register", adminRegister);
route.post("/login", adminLogin);
route.get("/me", authMiddleware, adminMiddleware, getCurrentAdmin);
route.post("/logout", authMiddleware, adminMiddleware, adminLogout);
route.get("/alluser", authMiddleware, adminMiddleware, getAllUser);

export default route;