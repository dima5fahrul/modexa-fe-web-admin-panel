// Auth endpoints of the gateway (no token needed).
import { apiPost } from "../../../shared/data/apiClient";

interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export async function login(email: string, password: string, remember = true): Promise<{ token: string }> {
  const res = await apiPost<LoginResponse>("/api/v1/auth/login", { email, password, remember });
  return { token: res.access_token };
}
