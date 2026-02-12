"use client"

import { useQuery } from "@tanstack/react-query"
import { Star, Package, Loader2 } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { productService } from "@/services/product.service"

interface ProductDetailDialogProps {
  productId: number | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ProductDetailDialog({
  productId,
  open,
  onOpenChange,
}: ProductDetailDialogProps) {
  const { data: product, isLoading } = useQuery({
    queryKey: ["product", productId],
    queryFn: () => productService.getProduct(productId!),
    enabled: !!productId && open,
  })

  const stockStatus =
    !product
      ? null
      : product.stock === 0
        ? { label: "Out of Stock", variant: "destructive" as const }
        : product.stock < 10
          ? { label: "Low Stock", variant: "outline" as const }
          : { label: "In Stock", variant: "secondary" as const }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : product ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl">{product.title}</DialogTitle>
            </DialogHeader>

            <div className="flex flex-col gap-4">
              {/* Image Gallery */}
              <div className="flex gap-2 overflow-x-auto pb-2">
                {product.images?.map((img, i) => (
                  <img
                    key={img}
                    src={img || "/placeholder.svg"}
                    alt={`${product.title} image ${i + 1}`}
                    className="h-40 w-40 flex-shrink-0 rounded-md object-cover border"
                  />
                ))}
                {(!product.images || product.images.length === 0) && (
                  <img
                    src={product.thumbnail || "/placeholder.svg"}
                    alt={product.title}
                    className="h-40 w-40 rounded-md object-cover border"
                  />
                )}
              </div>

              <Separator />

              {/* Details */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Price</p>
                  <p className="text-lg font-bold">
                    ${product.price.toFixed(2)}
                  </p>
                  {product.discountPercentage > 0 && (
                    <p className="text-sm text-emerald-600">
                      {product.discountPercentage}% off
                    </p>
                  )}
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Stock</p>
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4" />
                    <span className="font-medium">{product.stock}</span>
                    {stockStatus && (
                      <Badge variant={stockStatus.variant}>
                        {stockStatus.label}
                      </Badge>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Rating</p>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={`star-${i}`}
                        className={`h-4 w-4 ${
                          i < Math.floor(product.rating)
                            ? "fill-amber-500 text-amber-500"
                            : "text-muted-foreground"
                        }`}
                      />
                    ))}
                    <span className="ml-1 text-sm font-medium">
                      {product.rating.toFixed(1)}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Category</p>
                  <Badge variant="secondary" className="capitalize mt-1">
                    {product.category}
                  </Badge>
                </div>

                {product.brand && (
                  <div>
                    <p className="text-sm text-muted-foreground">Brand</p>
                    <p className="font-medium">{product.brand}</p>
                  </div>
                )}

                {product.sku && (
                  <div>
                    <p className="text-sm text-muted-foreground">SKU</p>
                    <p className="font-medium">{product.sku}</p>
                  </div>
                )}
              </div>

              <Separator />

              <div>
                <p className="text-sm font-medium mb-1">Description</p>
                <p className="text-sm text-muted-foreground">
                  {product.description}
                </p>
              </div>

              {product.reviews && product.reviews.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <p className="text-sm font-medium mb-2">
                      Reviews ({product.reviews.length})
                    </p>
                    <div className="flex flex-col gap-3 max-h-48 overflow-y-auto">
                      {product.reviews.map((review, i) => (
                        <div
                          key={`review-${review.reviewerEmail}-${i}`}
                          className="rounded-md border p-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">
                              {review.reviewerName}
                            </span>
                            <div className="flex items-center gap-1">
                              <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                              <span className="text-xs">{review.rating}</span>
                            </div>
                          </div>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {review.comment}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </>
        ) : (
          <div className="py-12 text-center text-muted-foreground">
            Product not found
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
