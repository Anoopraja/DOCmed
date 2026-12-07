import express from "express";
import authMiddleware, { requireRole } from "../middleware/auth.middleware.js";
import {shopownerMiddleware} from "../middleware/shopowner.middleware.js"
import {
	shopownerRegister,
	shopownerLogin,
	shopownerLogout,
	getShopownerOrders,
	updateShopownerOrderStatus
} from "../controller/shopowner.controller.js";
import { getCurrentUser } from "../controller/user.controller.js";
const route = express.Router();

route.post("/register", shopownerRegister);
route.post("/login", shopownerLogin);
route.post("/logout",shopownerLogout);
route.get("/me", authMiddleware, requireRole("shopowner"), getCurrentUser);
route.get("/orders", authMiddleware, requireRole("shopowner"), getShopownerOrders);
route.patch("/orders/:orderId/status", authMiddleware, requireRole("shopowner"), updateShopownerOrderStatus);

export default route;   