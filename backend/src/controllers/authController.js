import { login, register } from "../services/authService.js";

export async function registerAccount(request, response, next) {
  const { name, email, password } = request.body ?? {};
  if (
    typeof name !== "string" ||
    name.trim().length < 2 ||
    name.trim().length > 80 ||
    typeof email !== "string" ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof password !== "string" ||
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    return response.status(400).json({
      message: "Nama, email valid, dan kata sandi minimal 8 karakter wajib diisi."
    });
  }

  try {
    return response.status(201).json(await register({ name, email, password }));
  } catch (error) {
    return next(error);
  }
}

export async function loginAccount(request, response, next) {
  const { email, password } = request.body ?? {};
  if (
    typeof email !== "string" ||
    email.length > 254 ||
    typeof password !== "string" ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    return response.status(400).json({ message: "Email dan kata sandi wajib diisi." });
  }

  try {
    return response.json(await login({ email, password }));
  } catch (error) {
    return next(error);
  }
}
