
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
    try {
        let token;

        // Read Authorization header
        if (
        req.headers.authorization &&
        req.headers.authorization.startsWith("Bearer ")
        ) {
        token = req.headers.authorization.split(" ")[1];
        }

        // Check token availability
        if (!token) {
        return res.status(401).json({
            message: "Not authorized. Please login.",
        });
        }

        // Verify JWT token
        const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
        );

        // Find authenticated user
        const user = await User.findById(decoded.id).select(
        "-password"
        );

        if (!user) {
        return res.status(401).json({
            message: "User no longer exists.",
        });
        }

        // Attach user to request
        req.user = user;

        // Continue to next middleware or controller
        next();

    } catch (error) {
        return res.status(401).json({
        message: "Invalid or expired token",
        });
    }
};


const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    // Check whether user is authenticated
    if (!req.user) {
      return res.status(401).json({
        message: "Please login first",
      });
    }

    // Check user's role
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "You do not have permission to access this resource",
      });
    }

    next();
  };
};


module.exports = {
    protect,
    authorizeRoles
};
