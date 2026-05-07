import { useState, useEffect } from "react";
import useLeaveStore from "../../store/Leave";

const MonthlyLeaves = () => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const {
    getMonthlyLeaves,
    monthlyCurrentPageLeaves,
    monthlyPagination,
    monthlySummary,
    isLoading,
    getMonthlyPreviousPage,
    getMonthlyNextPage,
  } = useLeaveStore();

  // Generate last 2 years options
  const currentYear = new Date().getFullYear();
  const yearOptions = [currentYear, currentYear - 1];

  // Month options
  const monthOptions = [
    { value: 1, label: "January" },
    { value: 2, label: "February" },
    { value: 3, label: "March" },
    { value: 4, label: "April" },
    { value: 5, label: "May" },
    { value: 6, label: "June" },
    { value: 7, label: "July" },
    { value: 8, label: "August" },
    { value: 9, label: "September" },
    { value: 10, label: "October" },
    { value: 11, label: "November" },
    { value: 12, label: "December" },
  ];

  useEffect(() => {
    getMonthlyLeaves(selectedMonth, selectedYear);
  }, [selectedMonth, selectedYear]);

  const handleMonthChange = (e) => {
    setSelectedMonth(parseInt(e.target.value));
  };

  const handleYearChange = (e) => {
    setSelectedYear(parseInt(e.target.value));
  };

  return (
    <div className="container mx-auto px-4 py-6 font-poppins">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6">
        <h1 className="text-2xl text-[#332771] font-semibold mb-4 md:mb-0">
          Monthly Leave Statistics
        </h1>

        <div className="flex flex-col sm:flex-row gap-4">
          <div>
            <label
              htmlFor="month"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Select Month
            </label>
            <select
              id="month"
              value={selectedMonth}
              onChange={handleMonthChange}
              className="border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {monthOptions.map((month) => (
                <option key={month.value} value={month.value}>
                  {month.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="year"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Select Year
            </label>
            <select
              id="year"
              value={selectedYear}
              onChange={handleYearChange}
              className="border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {yearOptions.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Total Staff</h3>
          <p className="text-2xl font-semibold text-[#332771]">
            {monthlySummary.totalStaff}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Total Leaves</h3>
          <p className="text-2xl font-semibold text-[#332771]">
            {monthlySummary.totalLeaves}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Staff with Leaves</h3>
          <p className="text-2xl font-semibold text-[#332771]">
            {monthlySummary.staffWithLeaves}
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-40">
          <span className="loading loading-dots loading-md" />
        </div>
      ) : (
        <>
          {monthlyCurrentPageLeaves && monthlyCurrentPageLeaves.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-gray-200 rounded-lg shadow">
                  <thead className="bg-[#332771]">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                        Employee Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                        Department
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                        Position
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                        Total Leaves
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {monthlyCurrentPageLeaves.map((record) => (
                      <tr key={record._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {record.staffName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {record.department}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {record.position}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {record.totalLeaves}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls */}
              {monthlyPagination && (
                <div className="flex justify-center mt-4">
                  <div className="join">
                    <button
                      className="join-item btn"
                      disabled={monthlyPagination.page === 1}
                      onClick={getMonthlyPreviousPage}
                    >
                      «
                    </button>
                    <button className="join-item btn">
                      Page {monthlyPagination.page ?? 1}
                    </button>
                    <button
                      className="join-item btn"
                      disabled={monthlyPagination.page >= monthlyPagination.pages}
                      onClick={getMonthlyNextPage}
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
                No leave records found for this month.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default MonthlyLeaves; 