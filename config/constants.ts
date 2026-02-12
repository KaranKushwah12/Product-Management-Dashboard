export const API_BASE_URL = "https://dummyjson.com"

export const AUTH_ENDPOINTS = {
  LOGIN: "/auth/login",
  REFRESH: "/auth/refresh",
  ME: "/auth/me",
} as const

export const PRODUCT_ENDPOINTS = {
  LIST: "/products",
  SEARCH: "/products/search",
  CATEGORIES: "/products/categories",
  CATEGORY: "/products/category",
  ADD: "/products/add",
} as const

export const USER_ENDPOINTS = {
  LIST: "/users",
  SEARCH: "/users/search",
} as const

export const DEFAULT_PAGE_SIZE = 10
export const DEBOUNCE_DELAY = 300
export const TOKEN_EXPIRY_MINS = 1

export const STORAGE_KEYS = {
  ACCESS_TOKEN: "access_token",
  REFRESH_TOKEN: "refresh_token",
  USER: "auth_user",
  REMEMBER_ME: "remember_me_username",
  SIDEBAR_STATE: "sidebar_collapsed",
  SETTINGS: "app_settings",
} as const
