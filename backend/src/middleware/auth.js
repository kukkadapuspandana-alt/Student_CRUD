import jwt from "jsonwebtoken";

export default function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authentication required. Please log in." });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ message: "Authentication token is missing." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.userId, email: payload.email, name: payload.name };
    return next();
  } catch (error) {
    const message = error.name === "TokenExpiredError"
      ? "Your session has expired. Please log in again."
      : "Invalid authentication token. Please log in again.";
    return res.status(401).json({ message });
  }
}
