import { useState, useEffect } from "react";
import { format } from "date-fns";
import useCheckStore from "../../store/Check";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const AttendanceList = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(10);

  const {
    getAttendanceList,
    currentPageAttendance,
    attendancePagination,
    isFetchingAttendanceList,
  } = useCheckStore();

  useEffect(() => {
    // Load attendance data when component mounts or date/page changes
    getAttendanceList(
      format(selectedDate, "yyyy-MM-dd"),
      currentPage,
      recordsPerPage
    );
  }, [selectedDate, currentPage, recordsPerPage]);

  const handleDateChange = (date) => {
    setSelectedDate(date);
    setCurrentPage(1); // Reset to first page when date changes
  };

  const nextPage = () => {
    if (attendancePagination.currentPage < attendancePagination.totalPages) {
      setCurrentPage(attendancePagination.currentPage + 1);
    }
  };

  const previousPage = () => {
    if (attendancePagination.currentPage > 1) {
      setCurrentPage(attendancePagination.currentPage - 1);
    }
  };

  const handleLimitChange = (e) => {
    setRecordsPerPage(parseInt(e.target.value));
    setCurrentPage(1); // Reset to first page when limit changes
  };

  // Format time for display (convert ISO string to readable time)
  const formatTime = (isoTime) => {
    if (!isoTime) return "-";
    return format(new Date(isoTime), "h:mm a");
  };

  // Calculate work hours in a more human-readable format
  const formatWorkHours = (hours) => {
    if (!hours) return "-";

    const wholePart = Math.floor(hours);
    const minutePart = Math.round((hours - wholePart) * 60);

    return `${wholePart}h ${minutePart}m`;
  };

  // Format date for display
  const formatDate = (isoDate) => {
    if (!isoDate) return "-";
    return format(new Date(isoDate), "MMM dd, yyyy");
  };

  return (
    <div className="container mx-auto px-4 py-6 font-poppins">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6">
        <h1 className="text-2xl text-[#332771] font-semibold mb-4 md:mb-0">
          Attendance Records
        </h1>

        <div className="flex flex-col sm:flex-row gap-4">
          <div>
            <label
              htmlFor="date"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Select Date
            </label>
            <DatePicker
              selected={selectedDate}
              onChange={handleDateChange}
              dateFormat="yyyy-MM-dd"
              className="border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              maxDate={new Date()}
              placeholderText="Select date"
            />
          </div>

          {/* <div>
            <label
              htmlFor="records"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Records Per Page
            </label>
            <select
              id="records"
              className="border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={recordsPerPage}
              onChange={handleLimitChange}
            >
              <option value="5">5</option>
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="50">50</option>
            </select>
          </div> */}
        </div>
      </div>

      {isFetchingAttendanceList ? (
        <div className="flex items-center justify-center h-40">
          <span className="loading loading-dots loading-md" />
        </div>
      ) : (
        <>
          {currentPageAttendance && currentPageAttendance.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-gray-200 rounded-lg shadow">
                  <thead className="bg-[#332771]">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                        Employee Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                        Position
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                        Check In
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                        Check Out
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                        Work Hours
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {currentPageAttendance.map((record) => (
                      <tr key={record._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {record.staffName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {record.position}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatTime(record.checkInTime)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatTime(record.checkOutTime)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatWorkHours(record.workHours)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              record.status === "completed"
                                ? "bg-green-100 text-green-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {record.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls */}
              {attendancePagination && (
                <div className="flex justify-center mt-4">
                  <div className="join">
                    <button
                      className="join-item btn"
                      disabled={attendancePagination.currentPage === 1}
                      onClick={previousPage}
                    >
                      «
                    </button>
                    <button className="join-item btn">
                      Page {attendancePagination.currentPage ?? 1}
                    </button>
                    <button
                      className="join-item btn"
                      disabled={
                        attendancePagination.currentPage >=
                        attendancePagination.totalPages
                      }
                      onClick={nextPage}
                    >
                      »
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="flex justify-center items-center h-64 border rounded-lg bg-gray-50">
              <p className="text-lg text-gray-500">
                No attendance records found for this date.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AttendanceList;
