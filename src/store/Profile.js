import { create } from "zustand";
import apiService from "../api/services";
import toast from "react-hot-toast";

const initialState = {
  // All profiles fetched so far, organized by page number and search term
  profilesByPage: {},
  // Current displayed profiles
  profileList: [],
  pagination: {
    total: 0,
    page: 1,
    limit: 10,
    pages: 0
  },
  // Search state
  searchTerm: "",
  profile: {}, // individual profile details when viewed
  monthlyAttendance: null, // Monthly attendance data
  error: null,
  profileDetailError: null,
  isLoading: false,
  // Track which pages we've already fetched (with search terms)
  fetchedPages: new Set(),
};

// Helper function to trim and validate search term
const normalizeSearchTerm = (term) => {
  return (term || "").trim();
};

const useProfileStore = create((set, get) => ({
  ...initialState,

  getProfileList: async (page = 1, limit = 10, searchTerm = "") => {
    const { fetchedPages, profilesByPage } = get();

    // Normalize searchTerm to handle empty/whitespace values
    const normalizedSearchTerm = normalizeSearchTerm(searchTerm);

    // Create a cache key that includes normalized search term
    const pageKey = `${page}_${limit}_${normalizedSearchTerm}`;

    // If we already have this page cached with the same search term,
    // use the cached data instead of making an API call
    if (fetchedPages.has(pageKey) && profilesByPage[pageKey]) {
      set({
        profileList: profilesByPage[pageKey].data,
        pagination: {
          ...profilesByPage[pageKey].pagination,
          page: page,
          limit: limit,
        },
        searchTerm,
      });
      return;
    }

    // Otherwise, fetch from API
    try {
      set({ isLoading: true });

      // Build API query with pagination and optional search term
      let apiQuery = `page=${page}&limit=${limit}`;
      if (searchTerm) {
        apiQuery += `&search=${encodeURIComponent(searchTerm)}`;
      }

      // Pass query to the API call
      const response = await apiService?.profile?.searchProfile(apiQuery);

      if (response?.success) {
        // Update state with new data
        const updatedProfilesByPage = {
          ...get().profilesByPage,
          [pageKey]: {
            data: response.data.data,
            pagination: response.data.pagination,
          },
        };

        const updatedFetchedPages = new Set(get().fetchedPages);
        updatedFetchedPages.add(pageKey);

        set({
          profileList: response.data.data,
          pagination: response.data.pagination,
          profilesByPage: updatedProfilesByPage,
          fetchedPages: updatedFetchedPages,
          searchTerm,
          isLoading: false,
          error: null,
        });
      }
    } catch (error) {
      set({
        error: error?.data?.message || "Failed to fetch profiles",
        isLoading: false,
      });
    }
  },

  setSearchTerm: async (newSearchTerm) => {
    // Normalize search term to handle whitespace
    const normalizedSearchTerm = normalizeSearchTerm(newSearchTerm);

    // If after normalization the search term is the same as current, do nothing
    if (normalizedSearchTerm === get().searchTerm) {
      return;
    }

    // When search term changes, we should start from page 1
    await get().getProfileList(1, get().pagination.limit, normalizedSearchTerm);
  },

  nextPage: () => {
    const { pagination, searchTerm } = get();
    const currentPage = pagination.page;
    const totalPages = pagination.pages;

    // Only proceed if there's a next page available
    if (currentPage < totalPages) {
      get().getProfileList(currentPage + 1, pagination.limit, searchTerm);
    }
  },

  previousPage: () => {
    const { pagination, searchTerm } = get();
    const currentPage = pagination.page;

    // Only proceed if there's a previous page available
    if (currentPage > 1) {
      get().getProfileList(currentPage - 1, pagination.limit, searchTerm);
    }
  },

  setPageSize: async (newLimit) => {
    const { searchTerm } = get();
    // Changing page size requires refetching from API
    await get().getProfileList(1, newLimit, searchTerm);
  },

  goToPage: (pageNumber) => {
    const { pagination, searchTerm } = get();

    // Validate page number
    if (pageNumber >= 1 && pageNumber <= pagination.pages) {
      get().getProfileList(pageNumber, pagination.limit, searchTerm);
    }
  },

  viewProfile: async (id) => {
    try {
      set({ isLoading: true });
      const response = await apiService?.profile?.getProfileById(id);

      if (response?.success) {
        set({
          profile: response?.data,
          isLoading: false,
          profileDetailError: null,
        });

        return {
          success: true,
          data: response?.data,
        };
      }
    } catch (error) {
      set({
        profileDetailError:
          error?.data?.message || "Failed to fetch profile details",
        isLoading: false,
      });

      return {
        success: false,
        error: error?.data,
      };
    }
  },

  onUpdateProfile: async (id, data) => {
    try {
      const response = await apiService?.profile?.updateProfileById(id, data);
      
      if(response?.success) {
        toast.success(response?.message);
        
        // Update the profile in the current state if it exists
        set((state) => ({
          ...state,  // Preserve all existing state including methods
          profile: state.profile?._id === id ? { ...state.profile, ...data } : state.profile
        }));
        
        // Update the profile in the current profileList
        set((state) => ({
          ...state,  // Preserve all existing state including methods
          profileList: state.profileList.map(profile => 
            profile._id === id ? { ...profile, ...data } : profile
          )
        }));
        
        // Update the profile in all cached pages
        set((state) => {
          const updatedProfilesByPage = { ...state.profilesByPage };
          
          // Iterate through all cached pages and update the profile if found
          Object.keys(updatedProfilesByPage).forEach(pageKey => {
            const pageData = updatedProfilesByPage[pageKey];
            
            if (pageData && pageData.data) {
              // Find and update the profile in this page if it exists
              updatedProfilesByPage[pageKey] = {
                ...pageData,
                data: pageData.data.map(profile => 
                  profile._id === id ? { ...profile, ...data } : profile
                )
              };
            }
          });

          return {
            ...state,  // Preserve all existing state including methods
            profilesByPage: updatedProfilesByPage
          };
        });
      }
      
      return {
        success: true,
      };
    }
    catch(error) {
      toast.error(error?.data?.message);
      set({
        ...get(),  // Preserve all existing state including methods
        profileDetailError:
          error?.data?.message || "Failed to update profile details",
        isLoading: false,
      });
      return {
        success: false,
        error: error?.data,
      };
    }
  },

  // Force refresh data from API, ignoring cache
  refreshProfileList: async () => {
    const { pagination, searchTerm } = get();

    // Create a pageKey that includes search term
    const pageKey = `${pagination.page}_${pagination.limit}_${searchTerm}`;

    // Remove this page from fetchedPages
    const updatedFetchedPages = new Set(get().fetchedPages);
    updatedFetchedPages.delete(pageKey);

    set({ fetchedPages: updatedFetchedPages });

    // Fetch fresh data with current search term
    await get().getProfileList(pagination.page, pagination.limit, searchTerm);
  },

  // Clear search and reset to initial page
  clearSearch: async () => {
    // Only clear if there's currently a search term
    if (get().searchTerm) {
      await get().getProfileList(1, get().pagination.limit, "");
    }
  },

  // Get monthly attendance stats
  getMonthlyAttendance: async (month, year) => {
    try {
      set({ isLoading: true });
      const response = await apiService?.profile?.getMonthlyAttendance(`month=${month}&year=${year}`);

      if (response?.success) {
        set({
          isLoading: false,
          error: null,
          monthlyAttendance: response.data
        });
        return {
          success: true,
          data: response.data
        };
      }
    } catch (error) {
      set({
        error: error?.data?.message || "Failed to fetch monthly attendance",
        isLoading: false,
        monthlyAttendance: null
      });
      return {
        success: false,
        error: error?.data
      };
    }
  },

  resetProfileStore: () => {
    set(initialState);
  },
}));

export default useProfileStore;