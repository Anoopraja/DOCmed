import express from "express";
import { getAllProduct, addProduct, searchProduct } from "../controller/product.controller.js";
import authMiddleware from "../middleware/auth.middleware.js"
import { adminMiddleware } from "../middleware/admin.middleware.js";
import { userOrAdminMiddleware } from "../middleware/adminUser.middleware.js"
 const route = express.Router();

route.get("/allproducts", getAllProduct);
route.post("/addproduct",adminMiddleware, authMiddleware, addProduct)
route.get("/search", searchProduct);

export default route; 