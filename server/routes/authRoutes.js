const express = require("express");
const router = express.Router();
const auth = require("../middlewares/authMiddleware");
const { register, login, getTeachers, getMe } = require("../controllers/authController");

router.post("/signup", register);
router.post("/login", login);
router.get("/teachers", getTeachers);
router.get("/me", auth, getMe);

module.exports = router;