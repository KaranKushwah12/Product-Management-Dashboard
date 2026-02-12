"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ImageUploader } from "@/components/products/image-uploader"
import { productSchema, type ProductFormValues } from "@/lib/validations"
import { productService } from "@/services/product.service"
import type { Product } from "@/types"

interface ProductFormProps {
  product?: Product
  mode: "create" | "edit"
}

export function ProductForm({ product, mode }: ProductFormProps) {
  const router = useRouter()
  const queryClient = useQueryClient()

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: () => productService.getCategories(),
  })

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      title: product?.title || "",
      description: product?.description || "",
      price: product?.price || 0,
      discountPercentage: product?.discountPercentage || 0,
      stock: product?.stock || 0,
      brand: product?.brand || "",
      category: product?.category || "",
      thumbnail: product?.thumbnail || "",
      images: product?.images || [],
    },
  })

  const thumbnailValue = watch("thumbnail")
  const imagesValue = watch("images")
  const categoryValue = watch("category")

  // Populate form when editing
  useEffect(() => {
    if (product && mode === "edit") {
      setValue("title", product.title)
      setValue("description", product.description)
      setValue("price", product.price)
      setValue("discountPercentage", product.discountPercentage)
      setValue("stock", product.stock)
      setValue("brand", product.brand)
      setValue("category", product.category)
      setValue("thumbnail", product.thumbnail)
      setValue("images", product.images)
    }
  }, [product, mode, setValue])

  const createMutation = useMutation({
    mutationFn: (data: ProductFormValues) =>
      productService.createProduct({
        ...data,
        images: data.images || [],
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] })
      toast.success("Product created successfully!")
      router.push("/dashboard/products")
    },
    onError: () => {
      toast.error("Failed to create product")
    },
  })

  const updateMutation = useMutation({
    mutationFn: (data: ProductFormValues) =>
      productService.updateProduct(product!.id, {
        ...data,
        images: data.images || [],
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] })
      toast.success("Product updated successfully!")
      router.push("/dashboard/products")
    },
    onError: () => {
      toast.error("Failed to update product")
    },
  })

  const onSubmit = (data: ProductFormValues) => {
    if (mode === "create") {
      createMutation.mutate(data)
    } else {
      updateMutation.mutate(data)
    }
  }

  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="Product title"
                {...register("title")}
                aria-invalid={!!errors.title}
              />
              {errors.title && (
                <p className="text-xs text-destructive">{errors.title.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Product description"
                rows={4}
                {...register("description")}
                aria-invalid={!!errors.description}
              />
              {errors.description && (
                <p className="text-xs text-destructive">
                  {errors.description.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="brand">Brand</Label>
              <Input
                id="brand"
                placeholder="Brand name"
                {...register("brand")}
                aria-invalid={!!errors.brand}
              />
              {errors.brand && (
                <p className="text-xs text-destructive">{errors.brand.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={categoryValue}
                onValueChange={(val) => setValue("category", val)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories?.map((cat) => (
                    <SelectItem key={cat.slug} value={cat.slug}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category && (
                <p className="text-xs text-destructive">
                  {errors.category.message}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Pricing & Inventory</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="price">Price ($)</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    {...register("price")}
                    aria-invalid={!!errors.price}
                  />
                  {errors.price && (
                    <p className="text-xs text-destructive">
                      {errors.price.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="discountPercentage">Discount (%)</Label>
                  <Input
                    id="discountPercentage"
                    type="number"
                    step="0.1"
                    placeholder="0"
                    {...register("discountPercentage")}
                    aria-invalid={!!errors.discountPercentage}
                  />
                  {errors.discountPercentage && (
                    <p className="text-xs text-destructive">
                      {errors.discountPercentage.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="stock">Stock</Label>
                <Input
                  id="stock"
                  type="number"
                  placeholder="0"
                  {...register("stock")}
                  aria-invalid={!!errors.stock}
                />
                {errors.stock && (
                  <p className="text-xs text-destructive">
                    {errors.stock.message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Images</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label>Thumbnail</Label>
                <ImageUploader
                  value={thumbnailValue ? [thumbnailValue] : []}
                  onChange={(urls) => setValue("thumbnail", urls[0] || "")}
                  maxFiles={1}
                  label="Upload Thumbnail"
                />
                {errors.thumbnail && (
                  <p className="text-xs text-destructive">
                    {errors.thumbnail.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <Label>Gallery Images</Label>
                <ImageUploader
                  value={imagesValue || []}
                  onChange={(urls) => setValue("images", urls)}
                  maxFiles={5}
                  label="Upload Gallery"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-4">
        <Button type="submit" disabled={isSubmitting || isPending}>
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {mode === "create" ? "Create Product" : "Update Product"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/dashboard/products")}
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}
