"use client"

import React from "react"

import { useState, useCallback, useRef } from "react"
import { Upload, X, Loader2, ImageIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { uploadService } from "@/services/upload.service"
import { toast } from "sonner"

interface ImageUploaderProps {
  value: string[]
  onChange: (urls: string[]) => void
  maxFiles?: number
  label?: string
}

export function ImageUploader({
  value = [],
  onChange,
  maxFiles = 5,
  label = "Upload Images",
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || [])
      if (files.length === 0) return

      if (value.length + files.length > maxFiles) {
        toast.error(`Maximum ${maxFiles} images allowed`)
        return
      }

      setUploading(true)
      const newUrls: string[] = []

      for (const file of files) {
        const validationError = uploadService.validateFile(file)
        if (validationError) {
          toast.error(validationError)
          continue
        }

        try {
          setProgress(0)
          const result = await uploadService.uploadImage(file, (p) =>
            setProgress(p)
          )
          newUrls.push(result.secure_url)
        } catch (err) {
          toast.error(
            err instanceof Error ? err.message : "Upload failed"
          )
        }
      }

      if (newUrls.length > 0) {
        onChange([...value, ...newUrls])
      }

      setUploading(false)
      setProgress(0)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    },
    [value, onChange, maxFiles]
  )

  const removeImage = (index: number) => {
    const newUrls = value.filter((_, i) => i !== index)
    onChange(newUrls)
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading || value.length >= maxFiles}
        >
          {uploading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Upload className="mr-2 h-4 w-4" />
          )}
          {label}
        </Button>
        <span className="text-xs text-muted-foreground">
          {value.length}/{maxFiles} images (JPG, PNG, WebP, max 5MB)
        </span>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple={maxFiles > 1}
        className="hidden"
        onChange={handleFileSelect}
      />

      {uploading && (
        <Progress value={progress} className="h-2" />
      )}

      {value.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {value.map((url, index) => (
            <div
              key={url}
              className="group relative h-20 w-20 overflow-hidden rounded-md border"
            >
              <img
                src={url || "/placeholder.svg"}
                alt={`Upload ${index + 1}`}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => removeImage(index)}
                className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-destructive-foreground opacity-0 transition-opacity group-hover:opacity-100"
                aria-label="Remove image"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {value.length === 0 && !uploading && (
        <div
          className="flex h-20 cursor-pointer items-center justify-center rounded-md border border-dashed text-muted-foreground transition-colors hover:border-foreground/50"
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              fileInputRef.current?.click()
            }
          }}
          role="button"
          tabIndex={0}
          aria-label="Click to upload images"
        >
          <div className="flex flex-col items-center gap-1">
            <ImageIcon className="h-6 w-6" />
            <span className="text-xs">Click to upload</span>
          </div>
        </div>
      )}
    </div>
  )
}
