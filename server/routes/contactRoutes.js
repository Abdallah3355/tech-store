const express = require("express");
const router = express.Router();

const {
  sendMessage,
  getAllContactMessages,
  deleteContactMessage,
} = require("../controllers/contactController");

router.post("/", sendMessage);
router.get("/", getAllContactMessages);
router.delete("/:id", deleteContactMessage);

module.exports = router;