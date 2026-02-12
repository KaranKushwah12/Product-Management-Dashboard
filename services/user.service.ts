import apiClient from "@/lib/api-client"
import { USER_ENDPOINTS } from "@/config/constants"
import type { UsersResponse, User } from "@/types"

export const userService = {
  async getUsers(limit = 10, skip = 0): Promise<UsersResponse> {
    const response = await apiClient.get<UsersResponse>(
      `${USER_ENDPOINTS.LIST}?limit=${limit}&skip=${skip}`
    )
    return response.data
  },

  async searchUsers(
    query: string,
    limit = 10,
    skip = 0
  ): Promise<UsersResponse> {
    const response = await apiClient.get<UsersResponse>(
      `${USER_ENDPOINTS.SEARCH}?q=${encodeURIComponent(query)}&limit=${limit}&skip=${skip}`
    )
    return response.data
  },

  async getUser(id: number): Promise<User> {
    const response = await apiClient.get<User>(
      `${USER_ENDPOINTS.LIST}/${id}`
    )
    return response.data
  },

  async getTotalUsers(): Promise<{ total: number }> {
    const response = await apiClient.get<UsersResponse>(
      `${USER_ENDPOINTS.LIST}?limit=1&select=id`
    )
    return { total: response.data.total }
  },
}
