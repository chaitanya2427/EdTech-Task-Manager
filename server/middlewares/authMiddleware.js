const jwt = require("jsonwebtoken");
const User = require("../models/User");

const auth = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      return next({ status: 401, message: "Token missing" });
    }
    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded._id).select("-passwordHash");
    if (!user) return next({ status: 401, message: "Invalid token" });
    req.user = user;
    next();
  } catch (err) {
    next({ status: 401, message: "Unauthorized" });
  }
};

module.exports = auth;