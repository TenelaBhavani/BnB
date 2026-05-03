import ApiClient from "./apiClient";

export const uploadPropertyImages = async (
  propertyId: string,
  files: File[]
): Promise<string[]> => {
  if (!files || files.length === 0) {
    return [];
  }

  try {
    const formData = new FormData();

    // Add all files to FormData
    files.forEach((file) => {
      formData.append("images", file);
    });

    // Upload to backend
    const response = await ApiClient.post<any>(
      `/properties/host/${propertyId}/upload-images`,
      formData
    );

    // Return array of image URLs
    if (response.data && response.data.imageUrls) {
      return response.data.imageUrls;
    }

    return [];
  } catch (error) {
    console.error("Error uploading images:", error);
    throw new Error("Failed to upload images. Please try again.");
  }
};

export const validateImageFile = (file: File): string | null => {
  const validTypes = ["image/jpeg", "image/png", "image/webp"];
  const maxSize = 5 * 1024 * 1024; // 5MB

  if (!validTypes.includes(file.type)) {
    return "Please upload only JPG, PNG, or WebP images";
  }

  if (file.size > maxSize) {
    return "Image size must be less than 5MB";
  }

  return null;
};
