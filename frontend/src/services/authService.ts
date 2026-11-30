import { apiRequest } from "./apiClient";
import type { AuthSession } from "@/types/auth";

export function login(email: string, password: string) {
  return apiRequest<AuthSession>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
}

export function register(name: string, email: string, password: string) {
  return apiRequest<AuthSession>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password })
  });
}
