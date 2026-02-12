"use client"

import { useQuery } from "@tanstack/react-query"
import {
  Package,
  Users,
  AlertTriangle,
  DollarSign,
  Star,
  LayoutGrid,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { productService } from "@/services/product.service"
import { userService } from "@/services/user.service"

export function StatsCards() {
  const { data: allProducts, isLoading: loadingProducts } = useQuery({
    queryKey: ["products", "all-stats"],
    queryFn: () => productService.getAllProducts(),
  })

  const { data: usersData, isLoading: loadingUsers } = useQuery({
    queryKey: ["users", "total"],
    queryFn: () => userService.getTotalUsers(),
  })

  const { data: categories, isLoading: loadingCategories } = useQuery({
    queryKey: ["categories"],
    queryFn: () => productService.getCategories(),
  })

  const isLoading = loadingProducts || loadingUsers || loadingCategories

  const products = allProducts?.products || []
  const totalProducts = allProducts?.total || 0
  const totalUsers = usersData?.total || 0
  const lowStockItems = products.filter((p) => p.stock < 10).length
  const avgPrice =
    products.length > 0
      ? products.reduce((sum, p) => sum + p.price, 0) / products.length
      : 0
  const avgRating =
    products.length > 0
      ? products.reduce((sum, p) => sum + p.rating, 0) / products.length
      : 0
  const categoriesCount = categories?.length || 0

  const stats = [
    {
      title: "Total Products",
      value: totalProducts.toLocaleString(),
      icon: Package,
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-50 dark:bg-blue-950",
    },
    {
      title: "Total Users",
      value: totalUsers.toLocaleString(),
      icon: Users,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-50 dark:bg-emerald-950",
    },
    {
      title: "Low Stock Items",
      value: lowStockItems.toLocaleString(),
      icon: AlertTriangle,
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-50 dark:bg-amber-950",
    },
    {
      title: "Average Price",
      value: `$${avgPrice.toFixed(2)}`,
      icon: DollarSign,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-50 dark:bg-emerald-950",
    },
    {
      title: "Average Rating",
      value: avgRating.toFixed(2),
      icon: Star,
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-50 dark:bg-amber-950",
    },
    {
      title: "Categories",
      value: categoriesCount.toLocaleString(),
      icon: LayoutGrid,
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-50 dark:bg-blue-950",
    },
  ]

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={`stat-skeleton-${i}`}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-8 rounded" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-20" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.title}
            </CardTitle>
            <div className={`rounded-md p-2 ${stat.bg}`}>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
