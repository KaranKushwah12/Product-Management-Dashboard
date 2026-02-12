"use client"

import { useState, useCallback, useMemo } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Loader2,
  Download,
  PackageOpen,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Skeleton } from "@/components/ui/skeleton"
import { ProductDetailDialog } from "@/components/products/product-detail-dialog"
import { useDebounce } from "@/hooks/use-debounce"
import { productService } from "@/services/product.service"
import { useSettingsStore } from "@/stores/settings-store"
import type { Product } from "@/types"

type SortField = "title" | "price" | "rating" | "stock"
type SortDir = "asc" | "desc"

export default function ProductsPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const { pageSize, density } = useSettingsStore()

  // URL-synced state
  const initialPage = Number(searchParams.get("page")) || 1
  const initialSearch = searchParams.get("search") || ""
  const initialCategory = searchParams.get("category") || "all"

  const [page, setPage] = useState(initialPage)
  const [searchQuery, setSearchQuery] = useState(initialSearch)
  const [category, setCategory] = useState(initialCategory)
  const [sortField, setSortField] = useState<SortField>("title")
  const [sortDir, setSortDir] = useState<SortDir>("asc")
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null)
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)
  const [viewProductId, setViewProductId] = useState<number | null>(null)

  const debouncedSearch = useDebounce(searchQuery, 300)

  // Sync URL
  const updateUrl = useCallback(
    (p: number, s: string, c: string) => {
      const params = new URLSearchParams()
      if (p > 1) params.set("page", p.toString())
      if (s) params.set("search", s)
      if (c && c !== "all") params.set("category", c)
      const url = `/dashboard/products${params.toString() ? `?${params.toString()}` : ""}`
      router.replace(url, { scroll: false })
    },
    [router]
  )

  // Categories
  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: () => productService.getCategories(),
  })

  // Products data
  const skip = (page - 1) * pageSize

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["products", "list", debouncedSearch, category, page, pageSize],
    queryFn: async () => {
      if (debouncedSearch) {
        return productService.searchProducts(debouncedSearch, pageSize, skip)
      }
      if (category && category !== "all") {
        return productService.getProductsByCategory(category, pageSize, skip)
      }
      return productService.getProducts(pageSize, skip)
    },
  })

  const products = data?.products || []
  const total = data?.total || 0
  const totalPages = Math.ceil(total / pageSize)

  // Client-side sort
  const sortedProducts = useMemo(() => {
    const sorted = [...products].sort((a, b) => {
      const aVal = a[sortField]
      const bVal = b[sortField]
      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortDir === "asc"
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal)
      }
      return sortDir === "asc"
        ? (aVal as number) - (bVal as number)
        : (bVal as number) - (aVal as number)
    })
    return sorted
  }, [products, sortField, sortDir])

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: number) => productService.deleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] })
      toast.success("Product deleted successfully")
    },
    onError: () => {
      toast.error("Failed to delete product")
    },
  })

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    } else {
      setSortField(field)
      setSortDir("asc")
    }
  }

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
    updateUrl(newPage, searchQuery, category)
  }

  const handleSearchChange = (val: string) => {
    setSearchQuery(val)
    setPage(1)
    updateUrl(1, val, category)
  }

  const handleCategoryChange = (val: string) => {
    setCategory(val)
    setPage(1)
    updateUrl(1, searchQuery, val)
  }

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(id)) newSet.delete(id)
      else newSet.add(id)
      return newSet
    })
  }

  const toggleSelectAll = () => {
    if (selectedIds.size === products.length) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(products.map((p) => p.id)))
    }
  }

  const handleBulkDelete = () => {
    for (const id of selectedIds) {
      deleteMutation.mutate(id)
    }
    setSelectedIds(new Set())
    setBulkDeleteOpen(false)
  }

  const handleExportCSV = () => {
    if (!products.length) return
    const headers = [
      "ID",
      "Title",
      "Brand",
      "Category",
      "Price",
      "Stock",
      "Rating",
    ]
    const rows = products.map((p) => [
      p.id,
      `"${p.title}"`,
      `"${p.brand || ""}"`,
      p.category,
      p.price,
      p.stock,
      p.rating,
    ])
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "products.csv"
    a.click()
    URL.revokeObjectURL(url)
    toast.success("CSV exported successfully")
  }

  const compact = density === "compact"

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Products</h1>
          <p className="text-sm text-muted-foreground">
            Manage your product catalog ({total} total)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExportCSV}>
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
          <Button size="sm" asChild>
            <Link href="/dashboard/products/new">
              <Plus className="mr-2 h-4 w-4" />
              Add Product
            </Link>
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-8"
          />
        </div>
        <Select value={category} onValueChange={handleCategoryChange}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories?.map((cat) => (
              <SelectItem key={cat.slug} value={cat.slug}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {selectedIds.size > 0 && (
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setBulkDeleteOpen(true)}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete ({selectedIds.size})
          </Button>
        )}

        {isFetching && !isLoading && (
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        )}
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: pageSize }).map((_, i) => (
            <Skeleton key={`row-skeleton-${i}`} className="h-12 w-full" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-md border border-dashed py-16">
          <PackageOpen className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium">No products found</h3>
          <p className="text-sm text-muted-foreground mt-1">
            {debouncedSearch
              ? `No results for "${debouncedSearch}"`
              : "Get started by adding a product"}
          </p>
          {!debouncedSearch && (
            <Button size="sm" className="mt-4" asChild>
              <Link href="/dashboard/products/new">
                <Plus className="mr-2 h-4 w-4" /> Add Product
              </Link>
            </Button>
          )}
        </div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <Checkbox
                    checked={
                      products.length > 0 &&
                      selectedIds.size === products.length
                    }
                    onCheckedChange={toggleSelectAll}
                    aria-label="Select all"
                  />
                </TableHead>
                <TableHead className="w-12">Image</TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="-ml-3 h-8 text-xs"
                    onClick={() => handleSort("title")}
                  >
                    Title <ArrowUpDown className="ml-1 h-3 w-3" />
                  </Button>
                </TableHead>
                <TableHead className="hidden md:table-cell">Brand</TableHead>
                <TableHead className="hidden sm:table-cell">Category</TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="-ml-3 h-8 text-xs"
                    onClick={() => handleSort("price")}
                  >
                    Price <ArrowUpDown className="ml-1 h-3 w-3" />
                  </Button>
                </TableHead>
                <TableHead className="hidden lg:table-cell">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="-ml-3 h-8 text-xs"
                    onClick={() => handleSort("stock")}
                  >
                    Stock <ArrowUpDown className="ml-1 h-3 w-3" />
                  </Button>
                </TableHead>
                <TableHead className="hidden lg:table-cell">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="-ml-3 h-8 text-xs"
                    onClick={() => handleSort("rating")}
                  >
                    Rating <ArrowUpDown className="ml-1 h-3 w-3" />
                  </Button>
                </TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedProducts.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className={compact ? "py-1" : ""}>
                    <Checkbox
                      checked={selectedIds.has(product.id)}
                      onCheckedChange={() => toggleSelect(product.id)}
                      aria-label={`Select ${product.title}`}
                    />
                  </TableCell>
                  <TableCell className={compact ? "py-1" : ""}>
                    <img
                      src={product.thumbnail || "/placeholder.svg"}
                      alt={product.title}
                      className={`rounded object-cover ${compact ? "h-6 w-6" : "h-8 w-8"}`}
                    />
                  </TableCell>
                  <TableCell className={compact ? "py-1" : ""}>
                    <span className="font-medium text-sm truncate block max-w-[200px]">
                      {product.title}
                    </span>
                  </TableCell>
                  <TableCell className={`hidden md:table-cell ${compact ? "py-1" : ""}`}>
                    <span className="text-sm text-muted-foreground">
                      {product.brand || "-"}
                    </span>
                  </TableCell>
                  <TableCell className={`hidden sm:table-cell ${compact ? "py-1" : ""}`}>
                    <Badge variant="secondary" className="capitalize text-xs">
                      {product.category}
                    </Badge>
                  </TableCell>
                  <TableCell className={compact ? "py-1" : ""}>
                    <span className="font-medium">
                      ${product.price.toFixed(2)}
                    </span>
                  </TableCell>
                  <TableCell className={`hidden lg:table-cell ${compact ? "py-1" : ""}`}>
                    <Badge
                      variant={
                        product.stock === 0
                          ? "destructive"
                          : product.stock < 10
                            ? "outline"
                            : "secondary"
                      }
                    >
                      {product.stock}
                    </Badge>
                  </TableCell>
                  <TableCell className={`hidden lg:table-cell ${compact ? "py-1" : ""}`}>
                    <span className="text-sm">{product.rating.toFixed(1)}</span>
                  </TableCell>
                  <TableCell className={`text-right ${compact ? "py-1" : ""}`}>
                    <TooltipProvider>
                      <div className="flex items-center justify-end gap-1">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => setViewProductId(product.id)}
                            >
                              <Eye className="h-4 w-4" />
                              <span className="sr-only">View</span>
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>View</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              asChild
                            >
                              <Link
                                href={`/dashboard/products/${product.id}/edit`}
                              >
                                <Pencil className="h-4 w-4" />
                                <span className="sr-only">Edit</span>
                              </Link>
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Edit</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:text-destructive"
                              onClick={() => setDeleteTarget(product)}
                            >
                              <Trash2 className="h-4 w-4" />
                              <span className="sr-only">Delete</span>
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Delete</TooltipContent>
                        </Tooltip>
                      </div>
                    </TooltipProvider>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(page - 1)}
              disabled={page <= 1}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(page + 1)}
              disabled={page >= totalPages}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* View Dialog */}
      <ProductDetailDialog
        productId={viewProductId}
        open={!!viewProductId}
        onOpenChange={(open) => !open && setViewProductId(null)}
      />

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <strong>{deleteTarget?.title}</strong>? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteTarget) {
                  deleteMutation.mutate(deleteTarget.id)
                  setDeleteTarget(null)
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bulk Delete Confirmation */}
      <AlertDialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Bulk Delete</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {selectedIds.size} selected
              products? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBulkDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete All
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
