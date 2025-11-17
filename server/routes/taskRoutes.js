const express = require("express");
const router = express.Router();
const auth = require("../middlewares/authMiddleware");
const {
  getTasks,
  createTask,
  updateTask,
  deleteTask
} = require("../controllers/taskController");

router.use(auth); // require auth for all task routes

router.get("/", getTasks);
router.post("/", createTask);
router.put("/:id", updateTask);
router.delete("/:id", deleteTask);

module.exports = router;