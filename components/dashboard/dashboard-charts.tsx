"use client"

import { useQuery } from "@tanstack/react-query"
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { productService } from "@/services/product.service"

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
  "#6366f1",
  "#ec4899",
  "#14b8a6",
  "#f59e0b",
  "#8b5cf6",
]

export function DashboardCharts() {
  const { data: allProducts, isLoading } = useQuery({
    queryKey: ["products", "all-stats"],
    queryFn: () => productService.getAllProducts(),
  })

  const products = allProducts?.products || []

  // Products by Category - aggregate count
  const categoryMap = new Map<string, number>()
  for (const p of products) {
    categoryMap.set(p.category, (categoryMap.get(p.category) || 0) + 1)
  }
  const categoryData = Array.from(categoryMap.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8)

  // Price Range Distribution
  const priceRanges = [
    { range: "$0-50", min: 0, max: 50, count: 0 },
    { range: "$50-100", min: 50, max: 100, count: 0 },
    { range: "$100-500", min: 100, max: 500, count: 0 },
    { range: "$500-1000", min: 500, max: 1000, count: 0 },
    { range: "$1000+", min: 1000, max: Infinity, count: 0 },
  ]
  for (const p of products) {
    const range = priceRanges.find(
      (r) => p.price >= r.min && p.price < r.max
    )
    if (range) range.count++
  }

  // Top 10 rated products
  const topRated = [...products]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 10)
    .map((p) => ({
      name: p.title.length > 20 ? `${p.title.substring(0, 20)}...` : p.title,
      rating: p.rating,
    }))

  if (isLoading) {
    return (
      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={`chart-skeleton-${i}`} className={i === 2 ? "lg:col-span-2" : ""}>
            <CardHeader>
              <Skeleton className="h-5 w-40" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-64 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Products by Category</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
              >
                {categoryData.map((_, index) => (
                  <Cell
                    key={`cell-${categoryData[index].name}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Price Range Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={priceRanges}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="range" className="text-xs" />
              <YAxis className="text-xs" />
              <Tooltip />
              <Bar
                dataKey="count"
                fill="hsl(var(--chart-1))"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-base">Top 10 Rated Products</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={topRated} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis type="number" domain={[0, 5]} className="text-xs" />
              <YAxis
                type="category"
                dataKey="name"
                width={150}
                className="text-xs"
              />
              <Tooltip />
              <Bar
                dataKey="rating"
                fill="hsl(var(--chart-2))"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
