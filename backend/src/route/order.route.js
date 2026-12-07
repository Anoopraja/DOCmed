import express from "express";
import {
    bookOrder,
    getMyOrders,
    getOrderById,
    cancelOrder,
    getAllOrders,
    updateOrderStatus
} from "../controller/order.controller.js";
import { userMiddleware } from "../middleware/user.middleware.js";
import authMiddleware, { requireRole } from "../middleware/auth.middleware.js";

const route = express.Router();

route.post("/book", authMiddleware, bookOrder);
route.get("/myorders", userMiddleware, authMiddleware, getMyOrders);
route.get("/:orderId", userMiddleware, authMiddleware, getOrderById);
route.put("/cancel/:orderId", userMiddleware, authMiddleware, cancelOrder);
route.get("/all", authMiddleware, requireRole("admin"), getAllOrders);
// route.put("/status/:orderId", authMiddleware, updateOrderStatus);
export default route;