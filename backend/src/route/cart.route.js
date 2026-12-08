import express from "express";
import 
	authMiddleware,{
	adminMiddleware,
	shopownerMiddleware,
	userMiddleware,
	adminUserMiddleware
} from "../middleware/auth.middleware.js";
import {
	addToCart,
	clearCart,
	getCartItems,
	removeFromCart,
	updateCartItem,
} from "../controller/cart.controller.js";

const route = express.Router();

route.post("/add", authMiddleware,userMiddleware, addToCart);
route.get("/", authMiddleware,userMiddleware, getCartItems);
route.delete("/remove/:itemId", authMiddleware,userMiddleware, removeFromCart);
route.patch("/:itemId", authMiddleware,userMiddleware, updateCartItem);
route.delete("/:itemId", authMiddleware,userMiddleware ,removeFromCart);
route.delete("/", authMiddleware,userMiddleware, clearCart);


export default route;