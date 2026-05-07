import { create } from "zustand";
import apiService from "../api/services";
import toast from "react-hot-toast";
import useAuthStore from "./Auth";

const initialState = {
  checkInInfo: null,
  isCheckingIn: false,
  checkInError: null,
  isEarlyCheckingOut: false,
  earlyCheckOutPendingList: [],
  isFetchingEarlyCheckOutPendingList: false,
  earlyCheckoutError: null,
  isForgotCheckingOut: false, 
  forgotCheckOutMyRequestsList: [],
  isFetchingForgotCheckOutMyRequests: false,
  forgotCheckOutPendingList: [],
  isFetchingForgotCheckOutPendingList: false,
  forgotCheckoutError: null,
  geoLatitudeLongitude: null,
  geoLatitudeLongitudeError: null,
  isGettingLocation: false,
  isFetchingAttendanceList: false,
  attendanceList: {},
  currentPageAttendance: [],
  attendancePagination: {},
  attendanceFetchedQueries: {},
  isFetchingAvailableStaff: false,
  availableStaff: [],
  availableStaffPagination: {},
};

// Create a Promise-based geolocation function that can be awaited
const getCurrentPosition = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported by this browser."));
      return;
    }

    const options = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        let errorMessage;
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Location permission was denied.";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = "Location information is unavailable.";
            break;
          case error.TIMEOUT:
            errorMessage = "Location request timed out.";
            break;
          default:
            errorMessage = "An unknown error occurred while getting location.";
            break;
        }
        reject(new Error(errorMessage));
      },
      options
    );
  });
};

// Store geolocation data in localStorage
const storeLocationInLocalStorage = (location, address) => {
  try {
    const locationData = {
      coords: location,
      address: address,
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem("lastKnownLocation", JSON.stringify(locationData));
  } catch (error) {
    console.error("Failed to store location in localStorage:", error);
  }
};

// Get stored location from localStorage
const getStoredLocation = () => {
  try {
    const locationData = localStorage.getItem("lastKnownLocation");
    if (locationData) {
      return JSON.parse(locationData);
    }
    return null;
  } catch (error) {
    console.error("Failed to retrieve location from localStorage:", error);
    return null;
  }
};

const useCheckStore = create((set, get) => ({
  ...initialState,

  getGeoLocation: async () => {
    set({ isGettingLocation: true });

    try {
      // First check if permission is already granted
      const permissionResult = await navigator.permissions.query({
        name: "geolocation",
      });

      if (permissionResult.state === "denied") {
        set({
          geoLatitudeLongitudeError:
            "Location access is denied. Please enable location in your browser settings.",
          geoLatitudeLongitude: null,
          isGettingLocation: false,
        });
        throw new Error(
          "Location access is denied. Please enable location in your browser settings."
        );
      }

      // Get the position
      const position = await getCurrentPosition();

      // Update state with the position
      set({
        geoLatitudeLongitude: position,
        geoLatitudeLongitudeError: null,
        isGettingLocation: false,
      });

      return position;
    } catch (error) {
      set({
        geoLatitudeLongitudeError: error.message,
        geoLatitudeLongitude: null,
        isGettingLocation: false,
      });
      throw error;
    }
  },

  checkIn: async () => {
    set({ isCheckingIn: true, checkInError: null });

    try {
      const { user } = useAuthStore.getState();

      // Try to get location with improved error handling
      let currentLocation;
      try {
        // Use the improved getGeoLocation that returns a Promise
        currentLocation = await get().getGeoLocation();
      } catch (geoError) {
        toast.error(
          geoError.message ||
            "Failed to get location. Please check your browser settings."
        );
        set({ isCheckingIn: false });
        return;
      }

      // If we have location data Get address from OpenStreetMap
      try {
        const openStreetMapResponse = await fetch(
          `https://nominatim.openstreetmap.org/reverse?` +
            `lat=${currentLocation.latitude}&` +
            `lon=${currentLocation.longitude}&` +
            `format=json`
        );

        if (!openStreetMapResponse.ok) {
          throw new Error("Failed to get address from location service");
        }

        const addressData = await openStreetMapResponse.json();

        // Store location in localStorage for potential checkout use
        storeLocationInLocalStorage(currentLocation, addressData?.display_name);

        // Prepare and send check-in request
        const requestData = {
          ...currentLocation,
          address: addressData?.display_name,
        };

        // Send the request to API
        const response = await apiService.attendance.checkIn(requestData);

        if (response?.success) {
          toast.success(response?.message);
          set({ checkInInfo: response?.data });
        } else {
          throw new Error(response?.message || "Check-in failed");
        }
      } catch (error) {
        toast.error(error.message || "Failed to complete check-in process");
        set({ checkInError: error?.message });
      }
    } catch (error) {
      toast.error(error?.message || "An unexpected error occurred");
      set({ checkInError: error?.message });
    } finally {
      set({ isCheckingIn: false });
    }
  },

  checkOut: async () => {
    set({ isCheckingIn: true, checkInError: null });
    let usedStoredLocation = false;

    try {
      // Try to get current location first
      let currentLocation;
      let addressData;

      try {
        // Use the improved getGeoLocation that returns a Promise
        currentLocation = await get().getGeoLocation();

        // Get address from OpenStreetMap for current location
        const openStreetMapResponse = await fetch(
          `https://nominatim.openstreetmap.org/reverse?` +
            `lat=${currentLocation.latitude}&` +
            `lon=${currentLocation.longitude}&` +
            `format=json`
        );

        if (!openStreetMapResponse.ok) {
          throw new Error("Failed to get address from location service");
        }

        addressData = await openStreetMapResponse.json();
      } catch (geoError) {
        // Fallback: Try to use stored location from localStorage
        const storedLocation = getStoredLocation();

        if (storedLocation) {
          currentLocation = storedLocation.coords;
          addressData = { display_name: storedLocation.address };
          usedStoredLocation = true;
        } else {
          toast.error(
            "Failed to get location. Please check your browser settings."
          );

          set({ isCheckingIn: false });
          return;
        }
      }

      // Prepare and send check-out request
      try {
        const requestData = {
          ...currentLocation,
          address: addressData?.display_name,
        };

        const response = await apiService.attendance.checkOut(requestData);

        if (response?.success) {
          toast.success(response?.message);
          set({ checkInInfo: null });

          // If we successfully checked out with stored location, clear it
          if (usedStoredLocation) {
            localStorage.removeItem("lastKnownLocation");
          }
        } else {
          throw new Error(response?.message || "Check-out failed");
        }
      } catch (error) {
        toast.error(error.message || "Failed to complete check-out process");
        set({ checkInError: error?.message });
      }
    } catch (error) {
      toast.error(error?.message || "An unexpected error occurred");
      set({ checkInError: error?.message });
    } finally {
      set({ isCheckingIn: false });
    }
  },

  currentSession: async () => {
    try {
      const { checkInInfo } = get();

      if (checkInInfo) return;

      set({ isCheckingIn: true, checkInError: false });

      const response = await apiService.attendance.currentSession();

      set({ checkInInfo: response?.data });
    } catch (error) {
      //no need to show the error as it is to get the current session
    } finally {
      set({ isCheckingIn: false });
    }
  },

  earlyCheckOutRequest: async (data) => {
    set({
      isEarlyCheckingOut: true,
      earlyCheckoutError: null,
    });

    try {
      const response = await apiService.attendance.earlyCheckOutRequest(data);

      if (response?.success) {
        toast?.success(response?.message);

        return {
          success: true,
        };
      }
    } catch (error) {
      set({
        earlyCheckoutError: error?.data,
      });

      toast?.error(error?.message);

      return {
        success: false,
        error: error?.data,
      };
    } finally {
      set({
        isEarlyCheckingOut: false,
      });
    }
  },

  earlyCheckOutPendingRequest: async () => {
    set({ isFetchingEarlyCheckOutPendingList: true });
    try {
      const response =
        await apiService.attendance?.earlyCheckOutPendingRequest();

      if (response?.success) {
        set({ earlyCheckOutPendingList: response?.data });
      }
    } catch (error) {
      toast.error(error?.message || "An unexpected error occurred");
    } finally {
      set({ isFetchingEarlyCheckOutPendingList: false });
    }
  },

  earlyCheckOutPendingResponse: async (id, data) => {
    try {
      const response =
        await apiService.attendance?.earlyCheckOutPendingResponse(id, data);

      if (response?.success) {
        toast.success(response?.message || "Leave status updated successfully");

        // Filter out the processed request from the pending list
        const currentList = get().earlyCheckOutPendingList;
        const updatedList = currentList.filter((item) => item._id !== id);

        // Update the state with the filtered list
        set({ earlyCheckOutPendingList: updatedList });
      }
    } catch (error) {
      toast.error(error?.data?.message || "An error occurred");
    }
  },

  forgotCheckOutRequest: async (data) => {
    set({
      isForgotCheckingOut: true,
      forgotCheckoutError: null,
    });

    try {
      const response = await apiService.attendance.forgotCheckOutRequest(data);

      if (response?.success) {
        toast?.success(response?.message);

        return {
          success: true,
        };
      }
    } catch (error) {
      set({
        forgotCheckoutError: error?.data,
      });

      toast?.error(error?.message);

      return {
        success: false,
        error: error?.data,
      };
    } finally {
      set({
        isForgotCheckingOut: false,
      });
    }
  },

  forgotCheckOutMyRequests: async () => {
    set({ isFetchingForgotCheckOutMyRequests: true });
    try {
      const response = await apiService.attendance.forgotCheckOutMyRequests();

      if (response?.success) {
        // Store the entire response including meta information
        set({ forgotCheckOutMyRequestsList: response });
      } else {
        set({ forgotCheckOutMyRequestsList: [] });
      }
    } catch (error) {
      toast.error(error?.message || "An unexpected error occurred");
      set({ forgotCheckOutMyRequestsList: [] });
    } finally {
      set({ isFetchingForgotCheckOutMyRequests: false });
    }
  },

  forgotCheckOutPendingRequests: async () => {
    set({ isFetchingForgotCheckOutPendingList: true });
    try {
      const response = await apiService.attendance.forgotCheckOutPendingRequests();

      if (response?.success) {
        // Ensure we're storing an array
        const pendingList = Array.isArray(response?.data) ? response.data : [];
        set({ forgotCheckOutPendingList: pendingList });
      } else {
        set({ forgotCheckOutPendingList: [] });
      }
    } catch (error) {
      toast.error(error?.message || "An unexpected error occurred");
      set({ forgotCheckOutPendingList: [] });
    } finally {
      set({ isFetchingForgotCheckOutPendingList: false });
    }
  },

  forgotCheckOutRespond: async (id, data) => {
    try {
      const response = await apiService.attendance.forgotCheckOutRespond(id, data);

      if (response?.success) {
        toast.success(response?.message || "Request status updated successfully");

        // Filter out the processed request from the pending list
        const currentList = get().forgotCheckOutPendingList;
        const updatedList = currentList.filter((item) => item._id !== id);

        // Update the state with the filtered list
        set({ forgotCheckOutPendingList: updatedList });
      }
    } catch (error) {
      toast.error(error?.data?.message || "An error occurred");
    }
  },

  getAttendanceList: async (date, page = 1, limit = 10) => {
    set({ isFetchingAttendanceList: true });
    try {
      // Create a query key based on the date
      const queryKey = `date_${date}`;

      // Check if we've already fetched this page for this date
      const fetchedQueries = get().attendanceFetchedQueries;
      const hasPageInCache = fetchedQueries[queryKey]?.pages?.includes(page);

      // If we already have this page in cache, use it
      if (hasPageInCache) {
        const attendanceData = get().attendanceList[queryKey];
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const pageData = attendanceData
          .slice(startIndex, endIndex)
          .filter(Boolean);

        // If we have complete data for this page, use it from cache
        if (
          pageData.length ===
          Math.min(limit, fetchedQueries[queryKey].totalItems - startIndex)
        ) {
          set({
            currentPageAttendance: pageData,
            attendancePagination: {
              currentPage: page,
              totalPages: fetchedQueries[queryKey].totalPages,
              totalRecords: fetchedQueries[queryKey].totalItems,
              limit,
            },
            isFetchingAttendanceList: false,
          });
          return;
        }
      }

      // If not in cache or incomplete, fetch from API
      const apiQuery = `page=${page}&limit=${limit}`;
      const response = await apiService.attendance.getAttendanceList(
        date,
        apiQuery
      );

      if (response?.success) {
        const { records, pagination } = response?.data || {};
        const {
          totalRecords,
          totalPages,
          currentPage,
          limit: respLimit,
        } = pagination || {};

        // Update cache state
        const updatedFetchedQueries = { ...get().attendanceFetchedQueries };
        if (!updatedFetchedQueries[queryKey]) {
          updatedFetchedQueries[queryKey] = {
            pages: [currentPage],
            totalPages,
            totalItems: totalRecords,
          };
        } else {
          // Add this page to the list of fetched pages if not already there
          if (!updatedFetchedQueries[queryKey].pages.includes(currentPage)) {
            updatedFetchedQueries[queryKey].pages.push(currentPage);
          }
        }

        // Update attendance data in cache
        const updatedAttendance = { ...get().attendanceList };
        if (!updatedAttendance[queryKey]) {
          // Initialize array with empty slots for all items
          updatedAttendance[queryKey] = new Array(totalRecords).fill(null);
        }

        // Insert the fetched records at the correct positions
        const startIndex = (currentPage - 1) * respLimit;
        records.forEach((record, index) => {
          updatedAttendance[queryKey][startIndex + index] = record;
        });

        set({
          attendanceList: updatedAttendance,
          attendanceFetchedQueries: updatedFetchedQueries,
          currentPageAttendance: records,
          attendancePagination: {
            currentPage,
            totalPages,
            totalRecords,
            limit: respLimit,
          },
          isFetchingAttendanceList: false,
        });
      }
    } catch (error) {
      set({ isFetchingAttendanceList: false });
      toast.error(error?.message || "An unexpected error occurred");
    }
  },

  getAvailableStaff: async (page = 1, limit = 10) => {
    set({ isFetchingAvailableStaff: true });
    try {
      const apiQuery = `page=${page}&limit=${limit}`;
      const response = await apiService.attendance.getAvailableStaff(apiQuery);

      if (response?.success) {
        const { staff, pagination } = response?.data || {};

        set({
          availableStaff: staff,
          availableStaffPagination: pagination,
          isFetchingAvailableStaff: false,
        });
      }
    } catch (error) {
      set({ isFetchingAvailableStaff: false });
      toast.error(error?.message || "An unexpected error occurred");
    }
  },

  resetCheckStore: () => {
    set(initialState);
  },
}));

export default useCheckStore;
