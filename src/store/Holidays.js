import { create } from "zustand";
import apiService from "../api/services";
import toast from "react-hot-toast";

const useHolidaysStore = create((set, get) => ({
  // This will store holidays by year: { '2023': [...holidays], '2024': [...holidays] }
  cachedHolidays: {},
  holidayList: [],
  isLoading: false,
  holidayError: null,

  uploadHoliday: async (file) => {
    set({ isLoading: true, error: null });
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await apiService.holidays.uploadHolidays(formData);

      if (response?.success) {
        toast.success(response.message);
      }
    } catch (error) {
      toast.error(error?.data?.message);
    } finally {
      set({ isLoading: false });
    }
  },

  getHolidayList: async (year) => {
    set({ isLoading: true, error: null });
    try {
      // Check if we already have data for this year in cache
      const { cachedHolidays } = get();

      if (cachedHolidays[year]) {
        // Use cached data if available
        set({
          holidayList: cachedHolidays[year],
          isLoading: false,
        });
        return;
      }

      // If not in cache, fetch from API
      const apiQuery = `year=${year}`;
      const response = await apiService.holidays.getHolidays(apiQuery);

      // Update both the current holidayList and cache the result
      set((state) => ({
        holidayList: response?.data,
        cachedHolidays: {
          ...state.cachedHolidays,
          [year]: response?.data,
        },
      }));
    } catch (error) {
      set({ holidayError: error?.data });
    } finally {
      set({ isLoading: false });
    }
  },

  deleteHoliday: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const apiQuery = id;
      const response = await apiService.holidays.deleteHolidays(apiQuery);

      if (response?.success) {
        const { holidayList, cachedHolidays } = get();

        // Update holidayList
        const filteredHolidayList = holidayList.filter(
          (data) => data._id !== id
        );

        // Also update the cached data for all affected years
        const updatedCache = { ...cachedHolidays };
        for (const year in updatedCache) {
          updatedCache[year] = updatedCache[year].filter(
            (data) => data._id !== id
          );
        }

        set({
          holidayList: filteredHolidayList,
          cachedHolidays: updatedCache,
        });

        toast.success(response.message);
      }
    } catch (error) {
      toast.error(error?.data?.message);
    } finally {
      set({ isLoading: false });
    }
  },

  // Optional: add a method to clear the cache if needed
  clearCache: () => {
    set({ cachedHolidays: {} });
  },
}));

export default useHolidaysStore;
