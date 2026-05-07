import { create } from "zustand";
import apiService from "../api/services";
import toast from "react-hot-toast";
import useAuthStore from "./Auth";

const initialState = {
  noticeList: [],
  notice: {},
  isLoadingNotice: false,
  noticeError: null,
  noticeCache: {},
  cacheOrder: [],
};

const useNoticeStore = create((set, get) => ({
  ...initialState,

  saveNotice: async (data) => {
    set({ isLoadingNotice: true, noticeError: false });
    try {
      const response = await apiService.notice.saveNotice(data);
      if (response?.success) {
        toast.success(response?.message);

        if (response?.data?.status === "PUBLISHED") {
          // Get current user information once
          const currentUser = useAuthStore.getState().user?.personalInfo;
          const publishedByInfo = {
            personalInfo: {
              firstName: currentUser?.firstName,
              lastName: currentUser?.lastName,
            },
          };

          // Update notice list
          const { noticeList } = get();
          const updatedNotice = {
            ...response.data,
            publishedBy: publishedByInfo,
          };

          set({ noticeList: [...noticeList, updatedNotice] });

          // Update cache with new notice
          const { noticeCache, cacheOrder } = get();
          const newCache = {
            ...noticeCache,
            [response.data._id]: updatedNotice,
          };
          const newOrder = [response.data._id, ...cacheOrder].slice(0, 10);
          set({ noticeCache: newCache, cacheOrder: newOrder });
        }
      }

      return { success: true };
    } catch (error) {
      set({ noticeError: error?.data });
      toast.error(error?.data?.message);
      return {
        success: false,
        error: error?.data,
      };
    } finally {
      set({ isLoadingNotice: false });
    }
  },

  getNotice: async () => {
    set({ isLoadingNotice: true, error: null });
    try {
      const response = await apiService.notice.getNotice();
      set({ noticeList: response?.data?.notices });
    } catch (error) {
      // Silently handle error
    } finally {
      set({ isLoadingNotice: false });
    }
  },

  getNoticeById: async (id) => {
    set({ isLoadingNotice: true, error: null });

    try {
      // Check if notice exists in cache
      const { noticeCache, cacheOrder } = get();

      if (noticeCache[id]) {
        // Notice found in cache
        set({ notice: noticeCache[id] });

        // Move this id to the front of the cache order (most recently used)
        const newOrder = [
          id,
          ...cacheOrder.filter((cacheId) => cacheId !== id),
        ];

        set({ cacheOrder: newOrder });
        return;
      }

      // Fetch from API if not in cache
      const response = await apiService.notice?.getNoticeById(id);

      if (response?.data) {
        set({ notice: response.data });

        // Add to cache, maintaining maximum size of 10
        let newOrder = [id, ...cacheOrder];
        if (newOrder.length > 10) {
          // Remove the oldest cached notice
          const idToRemove = newOrder.pop();
          const newCache = { ...noticeCache };
          delete newCache[idToRemove];

          set({
            noticeCache: {
              ...newCache,
              [id]: response.data,
            },
            cacheOrder: newOrder,
          });
        } else {
          // Just add to cache normally
          set({
            noticeCache: {
              ...noticeCache,
              [id]: response.data,
            },
            cacheOrder: newOrder,
          });
        }
      }
    } catch (error) {
      // Silently handle error
    } finally {
      set({ isLoadingNotice: false });
    }
  },

  editNoticeById: async (id, data) => {
    set({ isLoadingNotice: true, noticeError: false });
    try {
      const response = await apiService.notice.editNoticeById(id, data);
      if (response?.success) {
        toast.success(response?.message);

        if (response?.data) {
          let updatedNotice = { ...response.data };

          // Add publishedBy info
          if (response?.data?.status === "PUBLISHED") {
            const currentUser = useAuthStore.getState().user?.personalInfo;
            const publishedByInfo = {
              personalInfo: {
                firstName: currentUser?.firstName,
                lastName: currentUser?.lastName,
              },
            };
            updatedNotice = {
              ...updatedNotice,
              publishedBy: publishedByInfo,
            };
          }

          // Update notice list - replace the existing notice
          const { noticeList } = get();
          const updatedNoticeList = noticeList.map((notice) =>
            notice._id === id ? updatedNotice : notice
          );

          // If the notice wasn't in the list, add it
          if (!noticeList.some((notice) => notice._id === id)) {
            updatedNoticeList.push(updatedNotice);
          }

          set({ noticeList: updatedNoticeList });

          // Update the current notice if we're viewing this one
          const { notice } = get();
          if (notice?._id === id) {
            set({ notice: updatedNotice });
          }

          // Update cache with edited notice
          const { noticeCache, cacheOrder } = get();
          const newCache = {
            ...noticeCache,
            [id]: updatedNotice,
          };

          // Move this notice to the front of the cache order
          const newOrder = [
            id,
            ...cacheOrder.filter((cacheId) => cacheId !== id),
          ].slice(0, 10);

          set({ noticeCache: newCache, cacheOrder: newOrder });
        }
      }

      return { success: true };
    } catch (error) {
      set({ noticeError: error?.data });
      toast.error(error?.data?.message);
      return {
        success: false,
        error: error?.data,
      };
    } finally {
      set({ isLoadingNotice: false });
    }
  },

  deleteNoticeById: async (id) => {
    try {
      const response = await apiService.notice.deleteNoticeById(id);
      if (response?.success) {
        toast.success(response?.message || "Notice deleted successfully");
        const currentNoticeList = get().noticeList;

        const updatedNoticeList = currentNoticeList?.filter(
          (data, index) => data._id !== id
        );

        set({ noticeList: updatedNoticeList });
      }
      return {
        success: true,
      };
    } catch (error) {
      toast.error(error?.data?.message || "An error occurred");
      return {
        success: false,
      };
    }
  },

  clearCache: () => {
    set({ noticeCache: {}, cacheOrder: [] });
  },

  resetNoticeStore: () => {
    set(initialState);
  },
}));

export default useNoticeStore;
