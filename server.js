const express = require("express");
require("dotenv").config();
const app = express();
const PORT = process.env.PORT || 8080;
const accountRoutes = require("./routes/accountRoutes");

// Middleware
app.use(express.json());
// Set header x-content dari ENV jika tersedia
app.use((req, res, next) => {
  const headerValue = process.env.X_CONTENT_HEADER;
  if (headerValue) {
    res.setHeader("x-content", headerValue);
  }
  next();
});

// Route sederhana
app.get("/", (req, res) => {
  res.send("Hello World!  Express.js is running");
});
app.use("/api/account", accountRoutes);

// Jalankan server
app.listen(PORT, () => {
  console.log(`service running in http://localhost:${PORT}`);
});
