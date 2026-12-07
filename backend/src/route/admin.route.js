import express from "express";
import authMiddleware, { requireRole } from "../middleware/auth.middleware.js";
import { adminRegister, adminLogin, getCurrentAdmin, adminLogout, getAllUser } from "../controller/admin.controller.js";
import { adminMiddleware } from "../middleware/admin.middleware.js";
const route = express.Router();

route.post("/register", adminRegister);
route.post("/login",adminMiddleware, adminLogin);
route.get("/me", adminMiddleware,authMiddleware, requireRole("admin"), getCurrentAdmin);
route.post("/logout", adminLogout);
route.get("/alluser",adminMiddleware, authMiddleware, requireRole("admin"), getAllUser);

export default route;   