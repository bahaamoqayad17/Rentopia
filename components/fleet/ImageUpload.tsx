import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, Upload, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";

// Image can be either a URL string (existing) or a File object (new)
type ImageItem = string | File;

interface ImageUploadProps {
  images: string[]; // Existing image URLs
  onChange: (images: ImageItem[]) => void; // Can include File objects for new images
  vehicleId?: string; // Optional, for existing vehicles
  initialFiles?: File[]; // Initial files to display (for preserving files across re-renders)
}

export const ImageUpload = ({
  images,
  onChange,
  vehicleId,
  initialFiles = [],
}: ImageUploadProps) => {
  const [newFiles, setNewFiles] = useState<File[]>(initialFiles);

  // Reset newFiles when images prop changes (e.g., when dialog opens/closes)
  // But preserve initialFiles if provided
  useEffect(() => {
    if (initialFiles && initialFiles.length > 0) {
      setNewFiles(initialFiles);
    } else if (!images || images.length === 0) {
      setNewFiles([]);
    }
    // If images change but we have initialFiles, keep the files
    // This allows preserving new files when existing images are updated
  }, [images, initialFiles]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const validFiles: File[] = [];
    let errorCount = 0;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      if (!file.type.startsWith("image/")) {
        toast.error(`الملف ${file.name} ليس صورة`);
        errorCount++;
        continue;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error(`حجم الصورة ${file.name} يجب أن يكون أقل من 5 ميجابايت`);
        errorCount++;
        continue;
      }

      validFiles.push(file);
    }

    if (validFiles.length > 0) {
      const updatedFiles = [...newFiles, ...validFiles];
      setNewFiles(updatedFiles);

      // Combine existing URLs with new File objects
      onChange([...images, ...updatedFiles]);
      toast.success(`تم إضافة ${validFiles.length} صورة`);
    }

    // Reset input
    e.target.value = "";
  };

  const getImageSrc = (image: ImageItem): string => {
    if (image instanceof File) {
      return URL.createObjectURL(image);
    }
    return image;
  };

  const removeImage = (index: number) => {
    // Calculate which images are URLs and which are Files
    const allImages: ImageItem[] = [...images, ...newFiles];
    const removedItem = allImages[index];

    if (removedItem instanceof File) {
      // Remove from newFiles
      const updatedFiles = newFiles.filter((file) => file !== removedItem);
      setNewFiles(updatedFiles);
      // Update parent with remaining images (URLs + remaining Files)
      onChange([...images, ...updatedFiles]);
    } else {
      // Remove from existing images (URLs)
      const updatedImages = images.filter((url) => url !== removedItem);
      // Update parent with remaining images (remaining URLs + Files)
      onChange([...updatedImages, ...newFiles]);
    }
    toast.success("تم حذف الصورة");
  };

  // Combine all images for display
  const allImages: ImageItem[] = [...images, ...newFiles];

  return (
    <div className="space-y-4">
      {/* Upload Button - Always at the top */}
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => document.getElementById("image-upload")?.click()}
        >
          <Upload className="ml-2 h-4 w-4" />
          إضافة صور
        </Button>
        <input
          id="image-upload"
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {/* Images Grid - Always shown below button */}
      {allImages.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {allImages.map((image, index) => {
            // Create a unique key for each image
            const imageKey = image instanceof File 
              ? `file-${index}-${image.name}-${image.size}` 
              : `url-${index}-${typeof image === 'string' ? image.slice(-20) : index}`;
            
            return (
              <div key={imageKey} className="relative group aspect-square">
                <img
                  src={getImageSrc(image)}
                  alt={`صورة ${index + 1}`}
                  className="w-full h-full object-cover rounded-lg border"
                  onError={(e) => {
                    // Handle broken image URLs
                    console.error("Failed to load image:", image);
                    (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect width='100' height='100' fill='%23ddd'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23999'%3Eخطأ في تحميل الصورة%3C/text%3E%3C/svg%3E";
                  }}
                />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute top-2 left-2 bg-destructive text-destructive-foreground p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10"
                  title="حذف الصورة"
                >
                  <X className="h-4 w-4" />
                </button>
                {index === 0 && (
                  <div className="absolute bottom-2 left-2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded">
                    الصورة الرئيسية
                  </div>
                )}
                {image instanceof File && (
                  <div className="absolute top-2 right-2 bg-blue-500 text-white text-xs px-2 py-1 rounded">
                    جديد
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="border-2 border-dashed rounded-lg p-8 text-center">
          <ImageIcon className="mx-auto h-12 w-12 text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground">لم يتم إضافة صور بعد</p>
        </div>
      )}
    </div>
  );
};
