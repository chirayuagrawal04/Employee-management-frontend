import { useState, useEffect } from "react";
import useHolidaysStore from "../../store/Holidays";
import { format } from "date-fns";
import deleteIcon from "../../assets/deleteIcon.svg";
import toast from "react-hot-toast";

function DeleteHolidays() {
  const { isLoading, getHolidayList, deleteHoliday, holidayList } =
    useHolidaysStore();

  const currentYear = new Date().getFullYear();
  const lastFiveYears = Array.from(
    { length: 5 },
    (_, i) => currentYear - (4 - i)
  );
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const getHolidaysForYear = async () => {
    await getHolidayList(selectedYear);
  };

  useEffect(() => {
    getHolidaysForYear();
  }, [selectedYear]); // Fetch data on mount

  const getHolidaysData = (year) => {
    setSelectedYear(year);
  };

  const deleteHolidays = async (id) => {
    try {
      await deleteHoliday(id);
    } catch (error) {
      toast.error(error.msg);
    }
  };

  // Function to format date (e.g., "2025-01-01T00:00:00.000Z" → "1st January 2025")
  const formatDate = (dateString) => {
    if (!dateString) return null;

    const date = new Date(dateString);
    const day = date.getDate();
    const month = format(date, "MMMM");
    const year = date.getFullYear();

    // Function to determine ordinal suffix
    const ordinalSuffix = (day) => {
      if (day > 3 && day < 21) return "th";
      switch (day % 10) {
        case 1:
          return "st";
        case 2:
          return "nd";
        case 3:
          return "rd";
        default:
          return "th";
      }
    };

    return (
      <span>
        <span className="relative">
          {day}
          <sup>{ordinalSuffix(day)}</sup>
        </span>{" "}
        {month} {year}
      </span>
    );
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-start mt-4 mb-4 p-4 font-poppins space-y-6">
      {/* Tabs */}
      <div
        role="tablist"
        className="tabs flex space-x-4 bg-gray-200 p-2 rounded-lg"
      >
        {lastFiveYears.map((year) => (
          <button
            key={year}
            role="tab"
            disabled={selectedYear === year}
            className={`tab px-6 py-0 rounded-lg transition-all duration-300 ${
              selectedYear === year
                ? "bg-[#332771] font-medium text-white !text-white text-center"
                : "bg-gray-100 text-gray-700"
            } disabled:opacity-100`}
            onClick={() => getHolidaysData(year)}
          >
            {year}
          </button>
        ))}
      </div>

      {/* Heading */}
      <div className="text-lg font-medium text-gray-700 text-center">
        List of Indian National Holidays For Year {selectedYear}
      </div>

      {/* Table */}
      <div className="overflow-x-auto w-full max-w-4xl">
        {isLoading ? (
          <div className="flex items-center justify-center h-40">
            <span className="loading loading-dots loading-md" />
          </div>
        ) : holidayList?.length === 0 ? (
          <div className="text-lg font-medium text-gray-700 text-center">
            No data found
          </div>
        ) : (
          <table className="table-auto w-full border border-gray-300 font-poppins">
            <tbody>
              {holidayList?.map((item, index) => (
                <tr key={index} className="even:bg-gray-100 text-center">
                  <td className="border border-gray-300 px-4 py-2">
                    {index + 1}
                  </td>
                  <td className="border border-gray-300 px-4 py-2">
                    {item?.name}
                  </td>
                  <td className="border border-gray-300 px-4 py-2">
                    {formatDate(item?.date)}
                  </td>
                  <td className="border border-gray-300 px-4 py-2">
                    {item?.weekDay}
                  </td>
                  <td className="border border-gray-300 px-4 py-2">
                    <button
                      type="button"
                      onClick={() => deleteHolidays(item?._id)}
                      className="cursor-pointer px-2 py-2 rounded-lg bg-[#FFC5C6] flex justify-center items-center hover:bg-[#fcb3b5]"
                    >
                      <img src={deleteIcon} className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default DeleteHolidays;
