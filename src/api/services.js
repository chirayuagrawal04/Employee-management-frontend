import api from "./axios";
import { apiFormData } from "./axios";

const apiService = {
  // Auth services
  auth: {
    login: (credentials) => api.post("/auth/login", credentials),
    register: (staffData) => api.post("/auth/register", staffData),
    logout: () => api.post("/auth/logout"),
  },

  //role
  role: {
    getRole: () => api.get("/role/roles"),
  },

  //profile
  profile: {
    getProfile: () => api.get("/profile/view"),
    getProfileById: (id) => api.get(`/profile/view/${id}`),
    changePassword: (data) => api.patch("/profile/changePassword", data),
    changeLocation: (id, data) => api.put(`/profile/location/${id}`, data),
    searchProfile: (apiQuery) => api.get(`/profile/search?${apiQuery}`),
    getProfileList: (apiQuery) => api.get(`/profile?${apiQuery}`),
    updateProfileById: (id, data) => api.patch(`/profile/update/${id}`, data),
    getMonthlyAttendance: (apiQuery) => api.get(`/profile/monthly-stats?${apiQuery}`),
  },

  leaves: {
    requestLeave: (data) => api.post("/staff-leave/request", data),
    getLeaves: (apiQuery) => api.get(`staff-leave?${apiQuery}`),
    updateLeavesStatus: (id, data) =>
      api.put(`staff-leave/leave-status/${id}`, data),
    getMonthlyLeaves: (apiQuery) => api.get(`staff-leave/monthly-stats?${apiQuery}`),
  },

  //attendance(check-in, check-out)
  attendance: {
    checkIn: (data) => api.post("/attendance/check-in", data),
    checkOut: (data) => api.patch("/attendance/check-out", data),
    currentSession: () => api.get("/attendance/currentSession"),
    earlyCheckOutRequest: (data) =>
      api.post("/attendance/early-checkout/request", data),
    earlyCheckOutPendingRequest: () =>
      api.get("/attendance/early-checkout/pending-requests"),
    earlyCheckOutPendingResponse: (id, data) =>
      api.patch(`/attendance/early-checkout/respond/${id}`, data),
    forgotCheckOutRequest: (data) =>
      api.post("/attendance/forgot-checkout/request", data),
    forgotCheckOutMyRequests: () =>
      api.get("/attendance/forgot-checkout/my-requests"),
    forgotCheckOutPendingRequests: () =>
      api.get("/attendance/forgot-checkout/pending-requests"),
    forgotCheckOutRespond: (id, data) =>
      api.patch(`/attendance/forgot-checkout/respond/${id}`, data),
    getAttendanceList: (date, apiQuery) =>
      api.get(`/attendance/list/${date}?${apiQuery}`),
    getAvailableStaff: (apiQuery) =>
      api.get(`/attendance/available-staff?${apiQuery}`),
  },

  //notice(Create, Edit)
  notice: {
    editNoticeById: (id, data) => api.put(`/notice/${id}`, data),
    deleteNoticeById: (id) => api.delete(`/notice/${id}`),
    getNotice: () => api.get("/notice"),
    getNoticeById: (id) => api.get(`/notice/${id}`),
    saveNotice: (data) => api.post("/notice/save-notice", data),
  },

  //Get Holidays Data
  holidays: {
    uploadHolidays: (data) => apiFormData.post("holiday/import-holidays", data),
    getHolidays: (apiQuery) => api.get(`/holiday/holidays?${apiQuery}`),
    deleteHolidays: (apiQuery) =>
      api.delete(`/holiday/delete-holiday/${apiQuery}`),
  },

  // Timesheet services
  timesheet: {
    // Staff operations
    createOrUpdateEntry: (data) => api.post("/timesheet", data),
    getMonthlyEntries: (year, month) => api.get(`/timesheet/${year}/${month}`),
    getEntry: (entryId) => api.get(`/timesheet/entry/${entryId}`),
    deleteEntry: (entryId) => api.delete(`/timesheet/${entryId}`),

    // Admin operations
    getAllEntries: (year, month) => api.get(`/timesheet/admin/all/${year}/${month}`),
    getEmployeeEntries: (staffId, year, month) =>
      api.get(`/timesheet/admin/employee/${staffId}/${year}/${month}`),
    approveEntry: (entryId) => api.put(`/timesheet/admin/approve/${entryId}`),
    rejectEntry: (entryId, data) => api.put(`/timesheet/admin/reject/${entryId}`, data),
  },
};

export default apiService;
