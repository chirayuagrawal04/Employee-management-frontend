import axios from "axios";
import { API_URL } from "../constants";

// Custom error class for API errors
class APIError extends Error {
  constructor(message, status, code, data) {
    super(message);
    this.name = "APIError";
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

// Error messages mapping
const ERROR_MESSAGES = {
  NETWORK_ERROR:
    "Unable to connect to the server. Please check your internet connection.",
  TIMEOUT_ERROR: "Request timed out. Please try again.",
  SERVER_ERROR: "An unexpected server error occurred. Please try again later.",
  NOT_FOUND: "The requested resource was not found.",
  UNAUTHORIZED: "Please login to continue.",
  FORBIDDEN: "You do not have permission to access this resource.",
  VALIDATION_ERROR: "Please check your input and try again.",
};

// Create axios instance with default config
const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

const apiFormData = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "multipart/form-data",
  },
  withCredentials: true,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    // Handle request errors
    return Promise.reject(
      new APIError(ERROR_MESSAGES.NETWORK_ERROR, null, "REQUEST_ERROR")
    );
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    // Handle successful responses
    return response.data;
  },
  (error) => {
    if (axios.isCancel(error)) {
      return Promise.reject(
        new APIError("Request cancelled", null, "CANCELLED")
      );
    }

    if (!error.response) {
      // Network errors, timeout, etc.
      const errorMessage =
        error.code === "ECONNABORTED"
          ? ERROR_MESSAGES.TIMEOUT_ERROR
          : ERROR_MESSAGES.NETWORK_ERROR;

      return Promise.reject(new APIError(errorMessage, null, error.code));
    }

    const { response } = error;
    let errorMessage;
    let errorCode;

    switch (response.status) {
      case 400:
        let errorMsg = null;
        // console.log(response);
        // if (Array.isArray(response.data.errors)) {
        // Format 1: Validation errors
        //   const errorMessages = response.data.errors.reduce((acc, curr) => {
        //     acc[curr.field] = curr.message;
        //     return acc;
        //   }, {});
        //   console.log(errorMessages);
        //   errorMsg = errorMessages;
        // } else {
        //   errorMsg = response.data.errors
        // }
        // // console.log(errorMessage);
        errorMessage =
          response.data?.message || ERROR_MESSAGES.VALIDATION_ERROR;
        errorCode = "VALIDATION_ERROR";
        break;
      case 401:
        errorMessage = response.data?.message || ERROR_MESSAGES.UNAUTHORIZED;
        errorCode = "UNAUTHORIZED";
        localStorage.removeItem("token");
        // Handle auth error
        if (!error.config.url.includes("/auth")) {
          // Redirect to login or refresh token
          window.location.href = "/login";
        }
        break;
      case 403:
        errorMessage = response.data?.message || ERROR_MESSAGES.FORBIDDEN;
        errorCode = "FORBIDDEN";
        break;
      case 404:
        errorMessage = response.data?.message || ERROR_MESSAGES.NOT_FOUND;
        errorCode = "NOT_FOUND";
        break;
      case 422:
        errorMessage =
          response.data?.message || ERROR_MESSAGES.VALIDATION_ERROR;
        errorCode = "VALIDATION_ERROR";
        break;
      default:
        errorMessage =
          response.status >= 500
            ? ERROR_MESSAGES.SERVER_ERROR
            : response.data?.message || "An unexpected error occurred";
        errorCode = response.status >= 500 ? "SERVER_ERROR" : "UNKNOWN_ERROR";
    }

    // Log error for debugging
    // if (process.env.NODE_ENV === 'development') {
    //   console.error('API Error:', {
    //     status: response.status,
    //     code: errorCode,
    //     message: errorMessage,
    //     data: response.data,
    //     url: error.config.url
    //   });
    // }

    return Promise.reject(
      new APIError(errorMessage, response.status, errorCode, response.data)
    );
  }
);

// Request interceptor for form data
apiFormData.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  () => {
    // Handle request errors
    return Promise.reject(
      new APIError(ERROR_MESSAGES.NETWORK_ERROR, null, "REQUEST_ERROR")
    );
  }
);

// Response interceptor for form data
apiFormData.interceptors.response.use(
  (response) => {
    // Handle successful responses
    return response.data;
  },
  (error) => {
    if (axios.isCancel(error)) {
      return Promise.reject(
        new APIError("Request cancelled", null, "CANCELLED")
      );
    }

    if (!error.response) {
      // Network errors, timeout, etc.
      const errorMessage =
        error.code === "ECONNABORTED"
          ? ERROR_MESSAGES.TIMEOUT_ERROR
          : ERROR_MESSAGES.NETWORK_ERROR;

      return Promise.reject(new APIError(errorMessage, null, error.code));
    }

    const { response } = error;
    let errorMessage;
    let errorCode;

    switch (response.status) {
      case 400:
        errorMessage =
          response.data?.message || ERROR_MESSAGES.VALIDATION_ERROR;
        errorCode = "VALIDATION_ERROR";
        break;
      case 401:
        errorMessage = response.data?.message || ERROR_MESSAGES.UNAUTHORIZED;
        errorCode = "UNAUTHORIZED";
        localStorage.removeItem("token");
        // Handle auth error
        if (!error.config.url.includes("/auth")) {
          // Redirect to login or refresh token
          window.location.href = "/login";
        }
        break;
      case 403:
        errorMessage = response.data?.message || ERROR_MESSAGES.FORBIDDEN;
        errorCode = "FORBIDDEN";
        break;
      case 404:
        errorMessage = response.data?.message || ERROR_MESSAGES.NOT_FOUND;
        errorCode = "NOT_FOUND";
        break;
      case 422:
        errorMessage =
          response.data?.message || ERROR_MESSAGES.VALIDATION_ERROR;
        errorCode = "VALIDATION_ERROR";
        break;
      default:
        errorMessage =
          response.status >= 500
            ? ERROR_MESSAGES.SERVER_ERROR
            : response.data?.message || "An unexpected error occurred";
        errorCode = response.status >= 500 ? "SERVER_ERROR" : "UNKNOWN_ERROR";
    }
    return Promise.reject(
      new APIError(errorMessage, response.status, errorCode, response.data)
    );
  }
);

export { APIError, ERROR_MESSAGES, apiFormData };
export default api;
