
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Check Authorization header
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Authentication required.",
    });
  }

  const token = authHeader.split(" ")[1];

  let decoded;

  // Verify JWT token
  try {
    decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token.",
    });
  }

  // Ensure token contains user ID
  if (!decoded.userId) {
    return res.status(401).json({
      message: "Invalid authentication token.",
    });
  }

  try {
    // Fetch current account status and role
    const user = await User.findById(
      decoded.userId
    ).select("_id role isActive");

    if (!user) {
      return res.status(401).json({
        message: "User account not found.",
      });
    }

    // Block deactivated accounts
    if (user.isActive === false) {
      return res.status(403).json({
        message: "Your account has been deactivated.",
      });
    }

    // Use current database information
    req.user = {
      userId: user._id.toString(),
      role: user.role,
    };

    next();
  } catch (error) {
    console.error(
      "Authentication middleware error:",
      error.message
    );

    return res.status(500).json({
      message: "Server error while validating account.",
    });
  }
};

module.exports = protect;
