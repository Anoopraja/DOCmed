export const userOrAdminMiddleware = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Please login first."
    });
  }

  if (!["user", "admin"].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: "Access denied."
    });
  }

  next();
};