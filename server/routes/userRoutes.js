const express = require("express");
const router = express.Router();

const {
  getAllUsers,
  updateUserRole,
} = require("../controllers/userController");

router.get("/", getAllUsers);
router.put("/:id/role", updateUserRole);

module.exports = router;