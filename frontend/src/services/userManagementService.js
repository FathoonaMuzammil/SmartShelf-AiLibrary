import API_BASE_URL from "./apiConfig.js";
import { getValidSession } from "./authUtils.js";

// Common request handler
const request = async (path, options = {}) => {
  try {
    const session = getValidSession();

    if (!session?.token) {
      throw new Error("Your session has expired. Please log in again.");
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method || "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.token}`,
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Something went wrong.");
    }

    return data;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Unable to connect to SmartShelf server. Please check whether the backend is running."
      );
    }

    throw error;
  }
};

// Get all registered users
export const getUsers = () =>
  request("/auth/users");

// Create a staff account
export const createStaffAccount = (userData) =>
  request("/auth/staff", {
    method: "POST",
    body: userData,
  });

// Activate or deactivate a user
export const updateUserStatus = (userId, isActive) =>
  request(`/auth/users/${userId}/status`, {
    method: "PATCH",
    body: {
      is_active: isActive,
    },
  });