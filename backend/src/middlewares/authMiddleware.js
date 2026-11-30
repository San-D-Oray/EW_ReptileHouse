import jwt from "jsonwebtoken";

export function requireAuth(request, response, next) {
  const token = request.headers.authorization?.replace(/^Bearer\s+/i, "");

  if (!token) {
    return response.status(401).json({ message: "Silakan masuk terlebih dahulu." });
  }

  try {
    request.user = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch {
    return response.status(401).json({ message: "Sesi tidak valid atau kedaluwarsa." });
  }
}

export function requireAdmin(request, response, next) {
  if (request.user?.role !== "ADMIN") {
    return response.status(403).json({ message: "Akses khusus admin." });
  }

  return next();
}
