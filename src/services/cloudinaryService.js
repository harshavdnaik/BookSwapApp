import { File } from "expo-file-system";

const CLOUDINARY_CLOUD_NAME = "";
const CLOUDINARY_UPLOAD_PRESET = "";

export async function uploadBookImage(imageUri) {
  if (!imageUri) {
    throw new Error("Please select a book image first.");
  }

  const uri = typeof imageUri === "string" ? imageUri : imageUri?.uri;

  if (!uri) {
    throw new Error("Invalid image URI. Please select the image again.");
  }

  const formData = new FormData();

  // Use Expo's File object instead of { uri, name, type }.
  const imageFile = new File(uri);
  formData.append("file", imageFile);

  formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
  formData.append("folder", "bookswap");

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
