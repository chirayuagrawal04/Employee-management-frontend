import { create } from "zustand";
import apiService from "../api/services";
import toast from "react-hot-toast";

const initialState = {
  user: null,
  isAdmin: false,
  preRoles: [],
  isLoading: false,
  error: null,
  searchProfileList: [],
  searchCache: {}, // Add cache for search results
  searchCacheOrder: [], // To track order of searches
}

const useAuthStore = create((set, get) => ({
  ...initialState,

  onLogin: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiService.auth.login(data);

      const isAdmin =
        response?.data?.data?.employmentInfo?.roles?.name === "Admin" ||
        response?.data?.data?.employmentInfo?.roles?.name === "HR";

      localStorage.setItem("token", response?.data?.token);
      // Success case
      set({
        user: response?.data?.data,
        isAdmin,
        error: null,
      });

      return {
        success: true,
        data: response?.data,
      };
    } catch (error) {
      set({
        error: error.message,
        user: null,
      });

      return {
        success: false,
        error: error.message,
      };
    } finally {
      set({ isLoading: false });
    }
  },

  onRegister: async (data) => {
    try {
      const response = await apiService?.auth?.register(data);

      if (response?.success) {
        toast?.success("Registration done successfully");
      }

      return {
        success: true,
      };
    } catch (error) {
      set({ error: error?.data });
      toast.error(error?.data?.message);
      return {
        success: false,
        error: error?.data,
      };
    }
  },

  onLogout: async (navigate) => {
    try {
      await apiService?.auth?.logout();
      localStorage.removeItem("token");
      navigate("/login");
    } catch (error) {
      //no need to handle the error
      localStorage.removeItem("token");
      navigate("/login");
    }
  },

  getRoles: async () => {
    try {
      const { preRoles } = get(); // Get the existing roles from the state
  
      if (preRoles?.length) {
        // If roles already exist, return early (cache hit)
        return;
      }
  
      const response = await apiService?.role?.getRole();
      set({ preRoles: response?.data });
    } catch (error) {
      // no need to catch the error
    }
  },  

  getProfile: async () => {
    try {
      const {user} = get();

      if(user) return;
      
      set({ isLoading: true, error: null });
      
      const response = await apiService?.profile?.getProfile();

      const isAdmin =
        response?.data?.employmentInfo?.roles?.name === "Admin" ||
        response?.data?.employmentInfo?.roles?.name === "HR";

      set({ user: response?.data, isAdmin });
    } catch (error) {
      set({ error: error?.message });
    } finally {
      set({ isLoading: false });
    }
  },

  onChangePassword: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiService?.profile?.changePassword(data);
      return response;
    } catch (error) {
      return error?.data;
    } finally {
      set({ isLoading: false });
    }
  },

  onChangeLocation: async (id, location) => {
    try {
      const response = await apiService.profile.changeLocation(id, {
        location,
      });
      if (response?.success) {
        const { user } = get();
        const updatedUserDetails = {
          ...user,
          location: location,
        };
        toast?.success(`Location set to ${location} successfully`);
        set({ user: updatedUserDetails });
        return {
          success: true,
        };
      }
    } catch (error) {
      toast.error(error?.data?.message);
      return {
        success: false,
      };
    }
  },

  searchProfile: async (apiQuery) => {
    try {
      // Check if search term is in cache
      const { searchCache, searchCacheOrder } = get();

      if (searchCache[apiQuery]) {
        // Use cached result
        set({ searchProfileList: searchCache[apiQuery] });

        // Update cache order (move this query to the end = most recent)
        const newOrder = searchCacheOrder.filter((term) => term !== apiQuery);
        newOrder.push(apiQuery);
        set({ searchCacheOrder: newOrder });

        return;
      }

      // Not in cache, fetch from API
      const response = await apiService?.profile?.searchProfile(apiQuery);
      const searchResults = response?.data?.data;

      // Update search results in state
      set({ searchProfileList: searchResults });

      // Update cache
      const newCache = { ...searchCache, [apiQuery]: searchResults };
      let newOrder = [...searchCacheOrder];

      // If query already exists in order, remove it
      if (newOrder.includes(apiQuery)) {
        newOrder = newOrder.filter((term) => term !== apiQuery);
      }

      // Add current query to end of order (most recent)
      newOrder.push(apiQuery);

      // If cache exceeds 10 items, remove oldest
      if (newOrder.length > 10) {
        const oldestQuery = newOrder.shift();
        const { [oldestQuery]: removedItem, ...restCache } = newCache;
        set({
          searchCache: restCache,
          searchCacheOrder: newOrder,
        });
      } else {
        set({
          searchCache: newCache,
          searchCacheOrder: newOrder,
        });
      }
    } catch (error) {
      // Handle error if needed
    }
  },

  clearSearchResults: () => {
    set({ searchProfileList: [] });
  },

  // Add method to clear cache if needed
  clearSearchCache: () => {
    set({
      searchCache: {},
      searchCacheOrder: [],
    });
  },

  resetAuthStore: () => {
    set(initialState);
  },
}));

export default useAuthStore;
