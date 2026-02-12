"use client"

import { StatsCards } from "@/components/dashboard/stats-cards"
import { DashboardCharts } from "@/components/dashboard/dashboard-charts"
import { RecentProducts } from "@/components/dashboard/recent-products"

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your product catalog and key metrics.
        </p>
      </div>
      <StatsCards />
      <DashboardCharts />
      <RecentProducts />
    </div>
  )
}
