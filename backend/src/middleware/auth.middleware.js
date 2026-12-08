
import jwt from "jsonwebtoken";
import User from "../model/user.model.js";

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Token not provided",
      });
    }

    const decoded = jwt.verify(token, process.env.SECRET_KEY);

    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: "Account is inactive",
      });
    }

    req.user = user;
    next();

  } catch (error) {
    console.error("Auth middleware error:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

// Role-based authorization
const requireRole = (...roles) => (req, res, next) => {

  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: "You do not have permission to access this resource",
    });
  }

  next();
};

// Individual role middlewares
const adminMiddleware = requireRole("admin");
const shopownerMiddleware = requireRole("shopowner");
const userMiddleware = requireRole("user");

// Admin + Shopowner
const adminShopownerMiddleware = requireRole("admin", "shopowner");

// Admin + User
const adminUserMiddleware = requireRole("admin", "user");

// All three roles
const allRolesMiddleware = requireRole(
  "admin",
  "shopowner",
  "user"
);

export {
  requireRole,
  adminMiddleware,
  shopownerMiddleware,
  userMiddleware,
  adminShopownerMiddleware,
  adminUserMiddleware,
  allRolesMiddleware
};

export default authMiddleware;
