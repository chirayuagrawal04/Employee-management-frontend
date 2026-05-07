import { create } from "zustand";
import apiService from "../api/services";
import toast from "react-hot-toast";

const initialState = {
  // Main data store for all fetched leaves
  leaves: {},
  // Current leaves being displayed
  currentPageLeaves: [],
  // Tracks which date ranges and statuses we've already fetched
  fetchedQueries: {},
  // Pagination info
  pagination: {
    page: 1,
    pages: 1,
    total: 0,
    limit: 10
  },
  // Monthly leaves specific states
  monthlyLeaves: {},
  monthlyCurrentPageLeaves: [],
  monthlyFetchedQueries: {},
  monthlyPagination: {
    page: 1,
    pages: 1,
    total: 0,
    limit: 10
  },
  monthlySummary: {
    totalLeaves: 0,
    totalStaff: 0,
    staffWithLeaves: 0,
    month: null,
    year: null,
    monthName: null
  },
  isLoading: false,
  error: null,
};

const useLeaveStore = create((set, get) => ({
  ...initialState,

  requestLeave: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiService.leaves.requestLeave(data);
      if (response?.success) {
        toast?.success(response?.message);
      } else {
        toast.error(response?.message);
      }
      return {
        success: true,
        message: response?.message,
      };
    } catch (error) {
      set({ error: error?.data });
      toast.error(error?.data?.message);
      return {
        success: false,
        error: error?.data,
      };
    } finally {
      set({ isLoading: false });
    }
  },

  getLeaves: async (apiQuery) => {
    const { fromDate, toDate, status, page = 1, limit = 10 } = apiQuery;

    // Create a cache key based on query parameters
    const queryKey = `${fromDate || "all"}_${toDate || "all"}_${
      status || "all"
    }`;
    const { fetchedQueries, leaves } = get();

    // Check if we already have this data cached
    const cachedData = fetchedQueries[queryKey];
    if (cachedData && cachedData.pages.includes(page)) {
      // Data is already cached, use it without making an API call
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginationData = {
        page,
        pages: cachedData.totalPages,
        total: cachedData.totalItems,
        limit,
      };

      set({
        currentPageLeaves: leaves[queryKey].slice(startIndex, endIndex),
        pagination: paginationData,
        isLoading: false,
      });

      return;
    }

    // Data not cached, need to fetch from API
    set({ isLoading: true, error: null });

    try {
      let query = `fromDate=${fromDate}&toDate=${toDate}&status=${status}&page=${page}&limit=${limit}`;

      const response = await apiService.leaves.getLeaves(query);

      if (response?.success) {
        const { leaves: fetchedLeaves, pagination: paginationData } =
          response?.data || {};
        const { page, pages, total, limit } = paginationData || {};

        // Update cache state
        const updatedFetchedQueries = { ...fetchedQueries };
        if (!updatedFetchedQueries[queryKey]) {
          updatedFetchedQueries[queryKey] = {
            pages: [page],
            totalPages: pages,
            totalItems: total,
          };
        } else {
          // Add this page to the list of fetched pages if not already there
          if (!updatedFetchedQueries[queryKey].pages.includes(page)) {
            updatedFetchedQueries[queryKey].pages.push(page);
          }
        }

        // Update leaves data in cache
        const updatedLeaves = { ...leaves };
        if (!updatedLeaves[queryKey]) {
          // Initialize array with empty slots for all items
          updatedLeaves[queryKey] = new Array(total).fill(null);
        }

        // Insert the fetched leaves at the correct positions
        const startIndex = (page - 1) * limit;
        fetchedLeaves.forEach((leave, index) => {
          updatedLeaves[queryKey][startIndex + index] = leave;
        });

        set({
          leaves: updatedLeaves,
          fetchedQueries: updatedFetchedQueries,
          currentPageLeaves: fetchedLeaves,
          pagination: { page, pages, total, limit },
          isLoading: false,
        });
      }
    } catch (error) {
      set({ error: error, isLoading: false });
      toast.error(error?.data?.message || "Failed to fetch leaves");
    }
  },

  getFilteredLeaves: async (apiQuery) => {
    // Reset pagination when applying new filters
    const newQuery = { ...apiQuery, page: 1 };
    await get().getLeaves(newQuery);
  },

  changePage: (newPage) => {
    const { pagination, fetchedQueries } = get();
    const { page, pages, limit } = pagination;

    // Validate page number
    if (newPage < 1 || newPage > pages || newPage === page) return;

    // Get current filter criteria
    const currentFilters = get().getCurrentFilters();

    // Create a query key to check cache
    const queryKey = `${currentFilters.fromDate || "all"}_${
      currentFilters.toDate || "all"
    }_${currentFilters.status || "all"}`;

    // Prepare API query
    const apiQuery = {
      ...currentFilters,
      page: newPage,
      limit,
    };

    // Check if we have the data cached
    const cachedData = fetchedQueries[queryKey];
    if (cachedData && cachedData.pages.includes(newPage)) {
      // We have the data cached, just update the current page
      const startIndex = (newPage - 1) * limit;
      const endIndex = startIndex + limit;
      const paginationData = {
        ...pagination,
        page: newPage,
      };

      set({
        currentPageLeaves: get().leaves[queryKey].slice(startIndex, endIndex),
        pagination: paginationData,
      });
    } else {
      // We need to fetch the data
      get().getLeaves(apiQuery);
    }
  },

  getPreviousPage: () => {
    const { pagination } = get();
    if (pagination.page > 1) {
      get().changePage(pagination.page - 1);
    }
  },

  getNextPage: () => {
    const { pagination } = get();
    if (pagination.page < pagination.pages) {
      get().changePage(pagination.page + 1);
    }
  },

  // Helper to get current filter settings
  getCurrentFilters: () => {
    // This would be implemented to retrieve the current fromDate, toDate, and status
    // For now, returning placeholder values.
    return {
      fromDate: get().currentFromDate || null,
      toDate: get().currentToDate || null,
      status: get().currentStatus || null,
    };
  },

  // Set filter values
  setFilterValues: (fromDate, toDate, status) => {
    set({
      currentFromDate: fromDate,
      currentToDate: toDate,
      currentStatus: status,
    });
  },

  updateLeaveStatus: async (id, data) => {
    set({ isLoading: true });
    try {
      const response = await apiService.leaves?.updateLeavesStatus(id, data);

      if (response?.success) {
        // Get the updated leave from the response
        const updatedLeave = response.data;
        const { leaves, fetchedQueries, currentPageLeaves, pagination } = get();
        const currentFilters = get().getCurrentFilters();

        // Create a deep copy of the leaves object
        const updatedLeaves = { ...leaves };

        // Always remove the leave from current page leaves
        const updatedCurrentPageLeaves = currentPageLeaves.filter(
          (leave) => leave._id !== id
        );

        // Get the old status before updating
        const currentPageIndex = currentPageLeaves.findIndex(
          (leave) => leave._id === id
        );
        const oldStatus =
          currentPageIndex !== -1
            ? currentPageLeaves[currentPageIndex].status
            : null;
        const newStatus = data.status;

        // Process all cached queries
        Object.keys(updatedLeaves).forEach((queryKey) => {
          // Parse the query key to get its components
          const [keyFromDate, keyToDate, keyStatus] = queryKey.split("_");

          // Remove the leave from any cache with 'pending' status
          if (keyStatus === "pending") {
            // Filter out the leave completely
            updatedLeaves[queryKey] = updatedLeaves[queryKey].filter(
              (leave) => leave && leave._id !== id
            );

            // Update the count in fetchedQueries
            if (fetchedQueries[queryKey]) {
              const updatedFetchedQueries = { ...fetchedQueries };
              updatedFetchedQueries[queryKey].totalItems -= 1;
              set({ fetchedQueries: updatedFetchedQueries });
            }
          } else if (keyStatus === oldStatus) {
            // Also remove from caches matching the old status
            updatedLeaves[queryKey] = updatedLeaves[queryKey].filter(
              (leave) => leave && leave._id !== id
            );

            // Update the count
            if (fetchedQueries[queryKey]) {
              const updatedFetchedQueries = { ...fetchedQueries };
              updatedFetchedQueries[queryKey].totalItems -= 1;
              set({ fetchedQueries: updatedFetchedQueries });
            }
          } else if (keyStatus === "all") {
            // For "all" status cache - update the status if found
            const leaveIndex = updatedLeaves[queryKey].findIndex(
              (leave) => leave && leave._id === id
            );

            if (leaveIndex !== -1) {
              updatedLeaves[queryKey][leaveIndex] = {
                ...updatedLeaves[queryKey][leaveIndex],
                status: newStatus,
              };
            }
          } else if (keyStatus === newStatus) {
            // For caches matching the new status - add the leave if date range matches
            const dateRangeMatches = doesDateRangeMatch(
              updatedLeave,
              keyFromDate,
              keyToDate
            );

            if (dateRangeMatches) {
              // Check if it already exists
              const existingIndex = updatedLeaves[queryKey].findIndex(
                (leave) => leave && leave._id === id
              );

              if (existingIndex === -1) {
                // Add to beginning of array (newest typically first)
                updatedLeaves[queryKey] = [
                  {
                    ...updatedLeave,
                    status: newStatus,
                  },
                  ...updatedLeaves[queryKey],
                ];

                // Update the count
                if (fetchedQueries[queryKey]) {
                  const updatedFetchedQueries = { ...fetchedQueries };
                  updatedFetchedQueries[queryKey].totalItems += 1;
                  set({ fetchedQueries: updatedFetchedQueries });
                }
              }
            }
          }
        });

        // Update the state
        set({
          leaves: updatedLeaves,
          currentPageLeaves: updatedCurrentPageLeaves,
          isLoading: false,
        });

        toast.success(response?.message || "Leave status updated successfully");

        return {
          success: true,
          message: response?.message,
        };
      } else {
        set({ isLoading: false });
        toast.error(response?.message || "Failed to update leave status");
        return {
          success: false,
          message: response?.message,
        };
      }
    } catch (error) {
      set({ isLoading: false });
      toast.error(error?.data?.message || "An error occurred");
      return {
        success: false,
        error: error?.data,
      };
    }
  },

  getMonthlyLeaves: async (month, year, page = 1, limit = 10) => {
    // Create a cache key based on month and year
    const queryKey = `month_${month}_${year}`;
    const { monthlyFetchedQueries, monthlyLeaves } = get();

    // Check if we already have this data cached
    const cachedData = monthlyFetchedQueries[queryKey];
    if (cachedData && cachedData.pages.includes(page)) {
      // Data is already cached, use it without making an API call
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginationData = {
        page,
        pages: cachedData.totalPages,
        total: cachedData.totalItems,
        limit,
      };

      set({
        monthlyCurrentPageLeaves: monthlyLeaves[queryKey].slice(
          startIndex,
          endIndex
        ),
        monthlyPagination: paginationData,
        monthlySummary: cachedData.summary,
        isLoading: false,
      });

      return;
    }

    // Data not cached, need to fetch from API
    set({ isLoading: true, error: null });

    try {
      const query = `month=${month}&year=${year}&page=${page}&limit=${limit}`;
      const response = await apiService.leaves.getMonthlyLeaves(query);

      if (response?.success) {
        const {
          stats,
          summary,
          pagination: paginationData,
        } = response?.data || {};
        const { page, pages, total, limit } = paginationData || {};

        // Update cache state
        const updatedFetchedQueries = { ...monthlyFetchedQueries };
        if (!updatedFetchedQueries[queryKey]) {
          updatedFetchedQueries[queryKey] = {
            pages: [page],
            totalPages: pages,
            totalItems: total,
            summary: summary,
          };
        } else {
          // Add this page to the list of fetched pages if not already there
          if (!updatedFetchedQueries[queryKey].pages.includes(page)) {
            updatedFetchedQueries[queryKey].pages.push(page);
          }
        }

        // Update leaves data in cache
        const updatedLeaves = { ...monthlyLeaves };
        if (!updatedLeaves[queryKey]) {
          // Initialize array with empty slots for all items
          updatedLeaves[queryKey] = new Array(total).fill(null);
        }

        // Insert the fetched leaves at the correct positions
        const startIndex = (page - 1) * limit;
        stats.forEach((stat, index) => {
          updatedLeaves[queryKey][startIndex + index] = stat;
        });

        set({
          monthlyLeaves: updatedLeaves,
          monthlyFetchedQueries: updatedFetchedQueries,
          monthlyCurrentPageLeaves: stats,
          monthlyPagination: { page, pages, total, limit },
          monthlySummary: summary,
          isLoading: false,
        });
      }
    } catch (error) {
      set({ error: error, isLoading: false });
      toast.error(error?.data?.message || "Failed to fetch monthly leaves");
    }
  },

  // Add methods for monthly leaves pagination
  changeMonthlyPage: (newPage) => {
    const { monthlyPagination, monthlyFetchedQueries } = get();
    const { page, pages, limit } = monthlyPagination;

    // Validate page number
    if (newPage < 1 || newPage > pages || newPage === page) return;

    // Get current month and year from the most recent query
    const currentMonthYear = Object.keys(monthlyFetchedQueries).pop();
    if (!currentMonthYear) return;

    const [_, month, year] = currentMonthYear.split("_");

    // Check if we have the data cached
    const cachedData = monthlyFetchedQueries[currentMonthYear];
    if (cachedData && cachedData.pages.includes(newPage)) {
      // We have the data cached, just update the current page
      const startIndex = (newPage - 1) * limit;
      const endIndex = startIndex + limit;
      const paginationData = {
        ...monthlyPagination,
        page: newPage,
      };

      set({
        monthlyCurrentPageLeaves: get().monthlyLeaves[currentMonthYear].slice(
          startIndex,
          endIndex
        ),
        monthlyPagination: paginationData,
      });
    } else {
      // We need to fetch the data
      get().getMonthlyLeaves(month, year, newPage, limit);
    }
  },

  getMonthlyPreviousPage: () => {
    const { monthlyPagination } = get();
    if (monthlyPagination.page > 1) {
      get().changeMonthlyPage(monthlyPagination.page - 1);
    }
  },

  getMonthlyNextPage: () => {
    const { monthlyPagination } = get();
    if (monthlyPagination.page < monthlyPagination.pages) {
      get().changeMonthlyPage(monthlyPagination.page + 1);
    }
  },

  resetLeaveStore: () => {
    set(initialState);
  },
}));

export default useLeaveStore;

// Helper function to check if a leave record falls within a date range
const doesDateRangeMatch = (leave, fromDateKey, toDateKey) => {
  // If the cache is for "all" dates, it always matches
  if (fromDateKey === "all" && toDateKey === "all") {
    return true;
  }
  
  const leaveDate = new Date(leave.date);
  
  // Check against fromDate if specified
  if (fromDateKey !== "all") {
    const fromDate = new Date(fromDateKey);
    if (leaveDate < fromDate) {
      return false;
    }
  }
  
  // Check against toDate if specified
  if (toDateKey !== "all") {
    const toDate = new Date(toDateKey);
    if (leaveDate > toDate) {
      return false;
    }
  }
  
  return true;
}