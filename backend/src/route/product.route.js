import express from "express";
import { getAllProduct, addProduct, searchProduct } from "../controller/product.controller.js";
import authMiddleware, {
  adminMiddleware,
  shopownerMiddleware,
  userMiddleware,
  adminUserMiddleware
} from "../middleware/auth.middleware.js"


 const route = express.Router();

route.get("/allproducts",authMiddleware, getAllProduct);
route.post("/addproduct",adminMiddleware, authMiddleware, addProduct)
route.get("/search", searchProduct);

export default route; 