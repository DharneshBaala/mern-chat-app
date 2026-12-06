import jwt from "jsonwebtoken";
import User from "../models/User.js";

/**
 * Protect REST routes by verifying the Bearer JWT and attaching req.user.
 */
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      res.status(401);
      throw new Error("Not authorized. Missing authentication token.");
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      res.status(401);
      throw new Error("Not authorized. User account no longer exists.");
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      res.status(401);
      return next(new Error("Session expired or invalid token. Please log in again."));
    }
    next(error);
  }
};
