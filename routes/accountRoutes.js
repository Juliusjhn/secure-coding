const express = require("express");
const router = express.Router();
const accountHandler = require("../handler/accountHandler");
const rateLimiter = require("../middleware/rateLimiter");
const authBearer = require("../middleware/authBearer");

// // Endpoint untuk create account
router.post("/create", authBearer(), rateLimiter(), accountHandler.createAccount);

module.exports = router;
