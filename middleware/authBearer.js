module.exports = function authBearer() {
  const expected = process.env.API_BEARER_TOKEN || "";
  return (req, res, next) => {
    const authHeader = req.headers["authorization"] || "";
    if (!expected) {
      return res.status(500).json({
        status: "ERROR",
        message: "Server misconfigured: API_BEARER_TOKEN not set",
      });
    }

    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ status: "FAILED", message: "Missing Bearer token" });
    }
    const token = authHeader.slice("Bearer ".length).trim();
    if (token !== expected) {
      return res.status(401).json({ status: "FAILED", message: "Invalid token" });
    }
    next();
  };
};


