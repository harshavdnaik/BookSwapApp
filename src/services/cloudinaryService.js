import { File } from "expo-file-system";

const CLOUDINARY_CLOUD_NAME = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;

const CLOUDINARY_UPLOAD_PRESET =
  process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

const CLOUDINARY_FOLDER =
  process.env.EXPO_PUBLIC_CLOUDINARY_FOLDER || "bookswap";

export async function uploadBookImage(imageUri) {
  if (!imageUri) {
    throw new Error("Please select a book image first.");
  }

  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
    throw new Error("Cloudinary configuration is missing.");
  }

  const uri = typeof imageUri === "string" ? imageUri : imageUri?.uri;

  if (!uri) {
    throw new Error("Invalid image URI. Please select the image again.");
  }

  const formData = new FormData();
  const imageFile = new File(uri);

  formData.append("file", imageFile);
  formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
  formData.append("folder", CLOUDINARY_FOLDER);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
    {
      method: "POST",
      body: formData,
    },
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result?.error?.message || "Could not upload the book image.",
    );
  }

  return {
    imageUrl: result.secure_url,
    publicId: result.public_id,
  };
}
