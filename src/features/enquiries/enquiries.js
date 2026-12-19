import { apiRequest } from "@/lib/api";

const ENQUIRIES_ENDPOINT = "/contact-enquiries/admin";

/**
 * Fetch enquiries with pagination, search and filters.
 *
 * @param {Object} params
 * @param {Object} options - Fetch options, including AbortSignal.
 */
export function getEnquiries(params = {}, options = {}) {
  const queryParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      queryParams.set(key, String(value));
    }
  });

  const queryString = queryParams.toString();

  const endpoint = queryString
    ? `${ENQUIRIES_ENDPOINT}?${queryString}`
    : ENQUIRIES_ENDPOINT;

  return apiRequest(endpoint, {
    method: "GET",
    ...options,
  });
}

/**
 * Fetch individual enquiry details.
 *
 * Opening a new enquiry automatically changes its status
 * to "read" on the backend.
 *
 * @param {string} id
 * @param {Object} options
 */
export function getEnquiryById(id, options = {}) {
  if (!id) {
    throw new Error("Enquiry ID is required.");
  }

  return apiRequest(`${ENQUIRIES_ENDPOINT}/${encodeURIComponent(id)}`, {
    method: "GET",
    ...options,
  });
}

/**
 * Update enquiry status.
 *
 * Allowed values:
 * new, read, replied, archived
 *
 * @param {string} id
 * @param {string} status
 */
export function updateEnquiryStatus(id, status) {
  if (!id) {
    throw new Error("Enquiry ID is required.");
  }

  const allowedStatuses = ["new", "read", "replied", "archived"];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid enquiry status.");
  }

  return apiRequest(`${ENQUIRIES_ENDPOINT}/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: { status },
  });
}

/**
 * Archive an enquiry.
 *
 * This is a soft archive, not permanent deletion.
 *
 * @param {string} id
 */
export function archiveEnquiry(id) {
  if (!id) {
    throw new Error("Enquiry ID is required.");
  }

  return apiRequest(`${ENQUIRIES_ENDPOINT}/${encodeURIComponent(id)}/archive`, {
    method: "PATCH",
  });
}
