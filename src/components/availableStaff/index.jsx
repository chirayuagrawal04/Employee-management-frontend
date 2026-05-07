import { useState, useEffect } from "react";
import useCheckStore from "../../store/Check";

const AvailableStaff = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(10);

  const {
    getAvailableStaff,
    availableStaff,
    availableStaffPagination,
    isFetchingAvailableStaff,
  } = useCheckStore();

  useEffect(() => {
    // Load available staff data when component mounts or page changes
    getAvailableStaff(currentPage, recordsPerPage);
  }, [currentPage, recordsPerPage]);

  const nextPage = () => {
    if (availableStaffPagination.currentPage < availableStaffPagination.totalPages) {
      setCurrentPage(availableStaffPagination.currentPage + 1);
    }
  };

  const previousPage = () => {
    if (availableStaffPagination.currentPage > 1) {
      setCurrentPage(availableStaffPagination.currentPage - 1);
    }
  };

  const handleLimitChange = (e) => {
    setRecordsPerPage(parseInt(e.target.value));
    setCurrentPage(1); // Reset to first page when limit changes
  };

  return (
    <div className="container mx-auto px-4 py-6 font-poppins">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6">
        <h1 className="text-2xl text-[#332771] font-semibold mb-4 md:mb-0">
          Available Staff
        </h1>

        <div className="flex flex-col sm:flex-row gap-4">
          <div>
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
          </div>
        </div>
      </div>

      {isFetchingAvailableStaff ? (
        <div className="flex items-center justify-center h-40">
          <span className="loading loading-dots loading-md" />
        </div>
      ) : (
        <>
          {availableStaff && availableStaff.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-gray-200 rounded-lg shadow">
                  <thead className="bg-[#332771]">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                        Staff Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                        Position
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                        Department
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {availableStaff.map((staff, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {staff.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {staff.position}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {staff.department}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              staff.status === "Available"
                                ? "bg-green-100 text-green-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {staff.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls */}
              {availableStaffPagination && (
                <div className="flex justify-center mt-4">
                  <div className="join">
                    <button
                      className="join-item btn"
                      disabled={availableStaffPagination.currentPage === 1}
                      onClick={previousPage}
                    >
                      «
                    </button>
                    <button className="join-item btn">
                      Page {availableStaffPagination.currentPage ?? 1}
                    </button>
                    <button
                      className="join-item btn"
                      disabled={
                        availableStaffPagination.currentPage >=
                        availableStaffPagination.totalPages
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
                No available staff members found.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AvailableStaff; 