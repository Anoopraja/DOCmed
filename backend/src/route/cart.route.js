import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import { userMiddleware } from "../middleware/user.middleware.js";
import {
	addToCart,
	clearCart,
	getCartItems,
	removeFromCart,
	updateCartItem,
} from "../controller/cart.controller.js";

const route = express.Router();

route.post("/add",userMiddleware, authMiddleware, addToCart);
route.get("/",userMiddleware, authMiddleware, getCartItems);
route.delete("/remove/:itemId",userMiddleware, authMiddleware, removeFromCart);
route.patch("/:itemId",userMiddleware, authMiddleware, updateCartItem);
route.delete("/:itemId",userMiddleware, authMiddleware, removeFromCart);
route.delete("/",userMiddleware, authMiddleware, clearCart);


export default route;