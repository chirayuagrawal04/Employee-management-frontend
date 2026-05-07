import { useState } from "react";
import useHolidaysStore from "../../store/Holidays";
import * as XLSX from "xlsx";

function HolidaysUpload() {
  const { isLoading, uploadHoliday } = useHolidaysStore();

  const [file, setFile] = useState(null);
  const [error, setError] = useState("");

  // Handle file selection
  const handleFileChange = (event) => {
    setFile(event.target.files[0]);
    setError(""); // Clear error on file selection
  };

  // Handle form submission
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!file) {
      setError("Please select an Excel file to upload.");
      return;
    }
    try {
      await uploadHoliday(file);
      setFile(null);
    } catch (error) {
      setError(error.message);
    }
  };

  // Handle demo file download
  const downloadDemoFile = () => {
    // Create sample data for the demo file
    const demoData = [
      {
        "Holiday Name": "ex:- Enter Holiday",
        Date: `ex:- 01/01/${new Date().getFullYear()}`,
      },
    ];

    // Create a new workbook and a worksheet
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(demoData);

    // Add the worksheet to the workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, "Holidays");

    // Generate Excel file and trigger download
    XLSX.writeFile(workbook, "holiday_template.xlsx");
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-start mt-4 mb-4 p-4 font-poppins space-y-6">
      {/* Heading */}
      <div className="text-lg font-medium text-[#332771] text-center">
        Upload National Holidays
      </div>

      <div className="flex flex-col items-center gap-6">
        {/* Download Demo sheet */}
        <div className="flex items-start justify-center gap-4">
          <p
            onClick={downloadDemoFile}
            className="font-medium text-[#332771] text-sm mt-1 cursor-pointer underline hover:text-[#22195a] transition-colors duration-200"
          >
            Click here to download the holiday template.
          </p>
        </div>

        <div className="flex items-start justify-center gap-4">
          {/* File Input */}
          <div className="flex flex-col">
            <input
              type="file"
              accept=".xls, .xlsx"
              onChange={handleFileChange}
              className={`file-input file-input-bordered w-full max-w-xs shadow-sm border-[#332771] focus:border-[#332771] focus:ring-[#332771] ${
                error ? "border-red-500" : ""
              }`}
            />
            {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={!file}
            className={`flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
              file
                ? "bg-[#332771] cursor-pointer hover:bg-[#d93311]"
                : "bg-gray-400 cursor-not-allowed"
            } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#e35d42]`}
          >
            {isLoading ? (
              <span className="loading loading-dots loading-md" />
            ) : (
              "Upload"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default HolidaysUpload;
