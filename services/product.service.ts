import apiClient from "@/lib/api-client"
import { PRODUCT_ENDPOINTS } from "@/config/constants"
import type { Product, ProductFormData, ProductsResponse, ProductCategory } from "@/types"

export const productService = {
  async getProducts(
    limit = 10,
    skip = 0
  ): Promise<ProductsResponse> {
    const response = await apiClient.get<ProductsResponse>(
      `${PRODUCT_ENDPOINTS.LIST}?limit=${limit}&skip=${skip}&select=id,title,description,price,discountPercentage,rating,stock,brand,category,thumbnail,images`
    )
    return response.data
  },

  async searchProducts(
    query: string,
    limit = 10,
    skip = 0
  ): Promise<ProductsResponse> {
    const response = await apiClient.get<ProductsResponse>(
      `${PRODUCT_ENDPOINTS.SEARCH}?q=${encodeURIComponent(query)}&limit=${limit}&skip=${skip}`
    )
    return response.data
  },

  async getProductsByCategory(
    category: string,
    limit = 10,
    skip = 0
  ): Promise<ProductsResponse> {
    const response = await apiClient.get<ProductsResponse>(
      `${PRODUCT_ENDPOINTS.CATEGORY}/${category}?limit=${limit}&skip=${skip}`
    )
    return response.data
  },

  async getProduct(id: number): Promise<Product> {
    const response = await apiClient.get<Product>(
      `${PRODUCT_ENDPOINTS.LIST}/${id}`
    )
    return response.data
  },

  async getCategories(): Promise<ProductCategory[]> {
    const response = await apiClient.get<ProductCategory[]>(
      PRODUCT_ENDPOINTS.CATEGORIES
    )
    return response.data
  },

  async createProduct(data: ProductFormData): Promise<Product> {
    const response = await apiClient.post<Product>(
      PRODUCT_ENDPOINTS.ADD,
      data
    )
    return response.data
  },

  async updateProduct(
    id: number,
    data: Partial<ProductFormData>
  ): Promise<Product> {
    const response = await apiClient.put<Product>(
      `${PRODUCT_ENDPOINTS.LIST}/${id}`,
      data
    )
    return response.data
  },

  async deleteProduct(id: number): Promise<Product> {
    const response = await apiClient.delete<Product>(
      `${PRODUCT_ENDPOINTS.LIST}/${id}`
    )
    return response.data
  },

  async getAllProducts(): Promise<ProductsResponse> {
    const response = await apiClient.get<ProductsResponse>(
      `${PRODUCT_ENDPOINTS.LIST}?limit=0&select=id,title,price,rating,stock,category`
    )
    return response.data
  },
}
