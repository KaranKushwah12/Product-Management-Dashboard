import apiClient from "@/lib/api-client"
import { AUTH_ENDPOINTS, STORAGE_KEYS, TOKEN_EXPIRY_MINS } from "@/config/constants"
import type { AuthResponse, LoginCredentials } from "@/types"

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>(AUTH_ENDPOINTS.LOGIN, {
      username: credentials.username,
      password: credentials.password,
      expiresInMins: TOKEN_EXPIRY_MINS,
    })

    const data = response.data

    // Store tokens
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, data.accessToken)
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, data.refreshToken)
    localStorage.setItem(
      STORAGE_KEYS.USER,
      JSON.stringify({
        id: data.id,
        username: data.username,
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        gender: data.gender,
        image: data.image,
      })
    )

    return data
  },

  logout() {
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN)
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN)
    localStorage.removeItem(STORAGE_KEYS.USER)
  },

  getAccessToken(): string | null {
    return typeof window !== "undefined"
      ? localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN)
      : null
  },

  isLoggedIn(): boolean {
    return !!this.getAccessToken()
  },
}
