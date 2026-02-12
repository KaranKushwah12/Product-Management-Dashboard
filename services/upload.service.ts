const CLOUDINARY_CLOUD_NAME = "demo"
const CLOUDINARY_UPLOAD_PRESET = "docs_upload_example_us_preset"

interface UploadResult {
  secure_url: string
  public_id: string
  width: number
  height: number
  format: string
}

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"]
const MAX_SIZE = 5 * 1024 * 1024 // 5MB

export const uploadService = {
  validateFile(file: File): string | null {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return "Only JPG, PNG, and WebP images are allowed"
    }
    if (file.size > MAX_SIZE) {
      return "File size must be less than 5MB"
    }
    return null
  },

  async uploadImage(
    file: File,
    onProgress?: (percent: number) => void
  ): Promise<UploadResult> {
    const error = this.validateFile(file)
    if (error) throw new Error(error)

    const formData = new FormData()
    formData.append("file", file)
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET)

    const xhr = new XMLHttpRequest()

    return new Promise<UploadResult>((resolve, reject) => {
      xhr.upload.addEventListener("progress", (event) => {
        if (event.lengthComputable && onProgress) {
          const percent = Math.round((event.loaded / event.total) * 100)
          onProgress(percent)
        }
      })

      xhr.addEventListener("load", () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(JSON.parse(xhr.responseText) as UploadResult)
        } else {
          reject(new Error("Upload failed"))
        }
      })

      xhr.addEventListener("error", () => reject(new Error("Upload failed")))

      xhr.open(
        "POST",
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`
      )
      xhr.send(formData)
    })
  },
}
