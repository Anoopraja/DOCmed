import express from "express";
import authMiddleware, {
  adminMiddleware,
  shopownerMiddleware,
  userMiddleware,
  adminUserMiddleware
} from "../middleware/auth.middleware.js";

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
route.get("/me", authMiddleware,shopownerMiddleware ,adminMiddleware, getCurrentUser);
route.get("/orders", authMiddleware,shopownerMiddleware, getShopownerOrders);
route.patch("/orders/:orderId/status", authMiddleware,shopownerMiddleware, updateShopownerOrderStatus);

export default route;   