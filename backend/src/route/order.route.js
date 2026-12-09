import express from "express";
import {
    bookOrder,
    getMyOrders,
    getOrderById,
    cancelOrder,
    getAllOrders,
    updateOrderStatus
} from "../controller/order.controller.js";
// import { userMiddleware } from "../middleware/user.middleware.js";
import authMiddleware, {
  adminMiddleware,
  shopownerMiddleware,
  userMiddleware,
  adminUserMiddleware
} from "../middleware/auth.middleware.js";

const route = express.Router();

route.post("/book", authMiddleware,userMiddleware, bookOrder);
route.get("/myorders", authMiddleware,adminMiddleware,shopownerMiddleware, getMyOrders);
route.get("/:orderId", authMiddleware,shopownerMiddleware, getOrderById);
route.put("/cancel/:orderId", authMiddleware,shopownerMiddleware, cancelOrder);
route.get("/all", authMiddleware,adminMiddleware, getAllOrders);
// route.put("/status/:orderId", authMiddleware, updateOrderStatus);
export default route;