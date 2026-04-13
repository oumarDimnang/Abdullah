import api from "./axios";
import type { AuthResponse, LoginRequest, RegisterRequest } from "@/types/auth";

export const login = (data: LoginRequest) =>
  api.post<AuthResponse>("/auth/login", data);

export const register = (data: RegisterRequest) =>
  api.post<AuthResponse>("/auth/register", data);

export const staffLogin = (data: LoginRequest) =>
  api.post<AuthResponse>("/auth/staff/login", data);

export const getMe = () => api.get<{ user: AuthResponse["user"] }>("/auth/me");
