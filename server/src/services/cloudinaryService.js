import cloudinary, { isCloudinaryConfigured } from "../config/cloudinary.js";
import ApiError from "../utils/ApiError.js";

export const uploadImage = (buffer, folder = "intellmeet/avatars") =>
  new Promise((resolve, reject) => {
    if (!isCloudinaryConfigured()) {
      return reject(new ApiError(503, "Cloudinary is not configured"));
    }

    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image", transformation: [{ width: 400, height: 400, crop: "fill" }] },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    stream.end(buffer);
  });

export const deleteImage = async (publicId) => {
  if (!publicId || !isCloudinaryConfigured()) return;
  await cloudinary.uploader.destroy(publicId);
};
