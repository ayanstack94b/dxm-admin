import { apiRequest } from "@/lib/api";

// Get Gallery photographs
export async function getGallery(params = {}) {
  const query = new URLSearchParams();

 const allowedParams = [
   "page",
   "limit",
   "search",
   "year",
   "event",
   "photoType",
   "sort",
 ];

  allowedParams.forEach((key) => {
    const value = params[key];

    if (value !== undefined && value !== null && value !== "") {
      query.set(key, String(value));
    }
  });

  const queryString = query.toString();

  return apiRequest(`/gallery${queryString ? `?${queryString}` : ""}`);
}

// Get published events for the uploader
export async function getGalleryEvents() {
  return apiRequest("/gallery/admin/events");
}

// Upload Gallery photographs
export async function uploadGalleryImages({ files, eventId, photoDate }) {
  const formData = new FormData();

  files.forEach((file) => {
    formData.append("images", file);
  });

  if (eventId) {
    formData.append("eventId", eventId);
  }

  if (photoDate) {
    formData.append("photoDate", photoDate);
  }

  return apiRequest("/gallery/admin/upload-images", {
    method: "POST",
    body: formData,
  });
}

// Delete an individual Gallery photograph
export async function deleteGalleryImage(id) {
  return apiRequest(`/gallery/admin/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
