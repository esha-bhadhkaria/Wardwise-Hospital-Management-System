const jwt = require("jsonwebtoken");

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      // Extract the token from the standard "Bearer <token>" authorization header.
      token = req.headers.authorization.split(" ")[1];

      const decoded = jwt.verify(
        token,
        "wardwise_secret"
      );

      console.log("Decoded JWT:", decoded);

      // Make the verified token payload available to downstream controllers and role checks.
      req.user = decoded;

      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Not authorized",
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "No token provided",
    });
  }
};

// Restrict a route to the roles listed when this middleware is attached.
const authorizeRoles = (...roles) => {
  return (req, res, next) => {

    console.log("User Role:", req.user.role);
    console.log("Allowed Roles:", roles);

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    next();
  };
};
module.exports = {
  protect,
  authorizeRoles,
};