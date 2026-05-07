import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useProfileStore from "../../store/Profile";
import { ChevronLeft, ChevronRight } from "lucide-react";

const MonthlyAttendance = () => {
  const { getMonthlyAttendance, isLoading } = useProfileStore();
  
  const [attendanceData, setAttendanceData] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [statsMessage, setStatsMessage] = useState("");
  
  // Month and year for display
  const currentMonth = currentDate.getMonth() + 1;
  const currentYear = currentDate.getFullYear();
  
  // Format month with leading zero
  const formattedMonth = currentMonth.toString().padStart(2, "0");
  
  // Month names for display
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Fetch attendance data when component mounts or when month/year changes
  useEffect(() => {
    const fetchAttendanceData = async () => {
      try {
        const response = await getMonthlyAttendance(formattedMonth, currentYear);
        if (response && response.success) {
          console.log(response);
          setAttendanceData(response.data || []);
          setStatsMessage(response.message || "");
        } else {
          console.error("Failed to fetch attendance data:", response);
          setAttendanceData([]);
          setStatsMessage("Could not load attendance data. Please try again later.");
        }
      } catch (error) {
        console.error("Error fetching attendance data:", error);
        setAttendanceData([]);
        setStatsMessage("Could not load attendance data. Please try again later.");
      }
    };
    
    fetchAttendanceData();
  }, [formattedMonth, currentYear, getMonthlyAttendance]);

  // Handle previous month
  const handlePrevMonth = () => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() - 1);
      return newDate;
    });
  };

  // Handle next month
  const handleNextMonth = () => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() + 1);
      return newDate;
    });
  };

  // Get status color based on attendance status
  const getStatusColor = (status, dayOfWeek, date) => {
    // Check for weekend (Saturday or Sunday)
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      return "bg-gray-300 text-gray-700";
    }
    
    // Check if it's a future date
    const dateObj = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (dateObj > today) {
      return "bg-gray-200";
    }
    
    switch (status) {
      case "present":
        return "bg-[#332771] text-white";
      case "absent":
        return "bg-red-500 text-white";
      case "leave":
        return "bg-yellow-500 text-white";
      case "incomplete":
        return "bg-orange-500 text-white";
      default:
        return "bg-gray-200";
    }
  };

  // Format hours as readable time
  const formatWorkHours = (hours) => {
    if (!hours && hours !== 0) return "N/A";
    
    const wholeHours = Math.floor(hours);
    const minutes = Math.round((hours - wholeHours) * 60);
    
    if (minutes === 0) {
      return `${wholeHours}h`;
    }
    return `${wholeHours}h ${minutes}m`;
  };

  // Format date for display (e.g., "2025-04-01" to "01")
  const formatDateDay = (dateString) => {
    if (!dateString) return "";
    return dateString.split("-")[2];
  };

  // Format ISO date to readable time
  const formatTime = (isoString) => {
    if (!isoString) return "N/A";
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Generate empty calendar days for the current month
  const generateEmptyCalendar = () => {
    const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
    const firstDayOfMonth = new Date(currentYear, currentMonth - 1, 1).getDay();
    
    const emptyCalendar = [];
    
    // Add days for the current month
    for (let i = 1; i <= daysInMonth; i++) {
      const day = {
        date: `${currentYear}-${formattedMonth}-${i.toString().padStart(2, '0')}`,
        dayOfWeek: (firstDayOfMonth + i - 1) % 7,
        dayName: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][(firstDayOfMonth + i - 1) % 7],
        status: "loading",
        attendance: null,
        leave: null
      };
      emptyCalendar.push(day);
    }
    
    return emptyCalendar;
  };

  // Use empty calendar if no data is loaded yet
  const calendarData = attendanceData && attendanceData.length > 0 
    ? attendanceData 
    : generateEmptyCalendar();

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto bg-white rounded-lg font-poppins">
      <h1 className="text-base md:text-2xl font-bold text-[#332771] mb-6">Attendance Calendar</h1>
      
      {/* Month Navigation */}
      <div className="flex justify-between items-center mb-6">
        <button 
          onClick={handlePrevMonth}
          className="btn btn-sm bg-[#332771] text-white hover:bg-[#261f53] border-none"
        >
          <ChevronLeft />
          Previous
        </button>
        
        <h2 className="text-xl font-semibold">
          {monthNames[currentMonth - 1]} {currentYear}
        </h2>
        
        <button 
          onClick={handleNextMonth}
          className="btn btn-sm bg-[#332771] text-white hover:bg-[#261f53] border-none"
        >
          Next
          <ChevronRight />
        </button>
      </div>
      
      {isLoading ? (
        <div className="flex justify-center my-12">
          <div className="loading loading-dots loading-lg text-[#332771]"></div>
        </div>
      ) : (
        <>
          {statsMessage && (
            <div className="mb-4 text-gray-600">{statsMessage}</div>
          )}
          
          {/* Day labels */}
          <div className="grid grid-cols-7 gap-1 mb-2 text-center font-medium">
            <div className="p-2">Sun</div>
            <div className="p-2">Mon</div>
            <div className="p-2">Tue</div>
            <div className="p-2">Wed</div>
            <div className="p-2">Thu</div>
            <div className="p-2">Fri</div>
            <div className="p-2">Sat</div>
          </div>
          
          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1 mb-6">
            {calendarData.map((day, index) => {
              // Calculate offset for the first day of the month
              const firstDayData = calendarData.find(d => d.date && d.date.endsWith("-01"));
              const firstDayOffset = firstDayData ? firstDayData.dayOfWeek : 0;
              
              // Check if it's a past date with no attendance or leave
              const dateObj = new Date(day.date);
              dateObj.setHours(0, 0, 0, 0);
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              const isPastDate = dateObj < today;
              const isFutureDate = dateObj > today;
              const isMissingData = !day.attendance && !day.leave && isPastDate && day.status !== "incomplete";
              const isWeekend = day.dayOfWeek === 0 || day.dayOfWeek === 6;
              
              let cellClass = "";
              if (isWeekend) {
                cellClass = "bg-gray-300 text-gray-700";
              } else if (isFutureDate) {
                cellClass = "bg-gray-200";
              } else if (day.status === "incomplete") {
                cellClass = "bg-orange-500 text-white";
              } else if (isMissingData) {
                cellClass = "bg-gray-100 border-red-500"; // Use gray background with red border for missing data
              } else {
                cellClass = getStatusColor(day.status, day.dayOfWeek, day.date);
              }
              
              // Add empty cells for days before the first day of the month
              if (index === 0 && day.date && day.date.endsWith("-01")) {
                const emptyCells = Array.from({ length: firstDayOffset }, (_, i) => (
                  <div key={`empty-${i}`} className="aspect-square p-2 bg-gray-100 rounded opacity-50"></div>
                ));
                
                return [
                  ...emptyCells,
                  <div 
                    key={day.date} 
                    className={`aspect-square p-1 rounded border relative group ${cellClass}`}
                  >
                    {day.leave && (
                      <div className="absolute hidden group-hover:block z-10 bg-black bg-opacity-80 text-white text-xs rounded p-1 w-40 -top-12 left-1/2 transform -translate-x-1/2 text-center">
                        {day.leave.reason}
                      </div>
                    )}
                    <div className="font-bold">{formatDateDay(day.date)}</div>
                    {isWeekend ? (
                      <div className="text-xs font-semibold">NA</div>
                    ) : isFutureDate ? (
                      <div className="text-xs">Upcoming</div>
                    ) : day.status === "present" && day.attendance ? (
                      <div className="text-xs">{formatWorkHours(day.attendance.workHours)}</div>
                    ) : day.status === "leave" && day.leave ? (
                      <div className="text-xs">Leave</div>
                    ) : day.status === "incomplete" ? (
                      <div className="text-xs">Incomplete</div>
                    ) : isMissingData ? (
                      <div className="text-xs text-red-600 font-semibold">NA</div>
                    ) : null}
                  </div>
                ];
              }
              
              return (
                <div 
                  key={day.date} 
                  className={`aspect-square p-1 rounded border relative group ${cellClass}`}
                >
                  {day.leave && (
                    <div className="absolute hidden group-hover:block z-10 bg-black bg-opacity-80 text-white text-xs rounded p-1 w-40 -top-12 left-1/2 transform -translate-x-1/2 text-center">
                      {day.leave.reason}
                    </div>
                  )}
                  <div className="font-bold">{formatDateDay(day.date)}</div>
                  {isWeekend ? (
                    <div className="text-xs font-semibold">NA</div>
                  ) : isFutureDate ? (
                    <div className="text-xs">Upcoming</div>
                  ) : day.status === "present" && day.attendance ? (
                    <div className="text-xs">{formatWorkHours(day.attendance.workHours)}</div>
                  ) : day.status === "leave" && day.leave ? (
                    <div className="text-xs">Leave</div>
                  ) : day.status === "incomplete" ? (
                    <div className="text-xs">Incomplete</div>
                  ) : isMissingData ? (
                    <div className="text-xs text-red-600 font-semibold">NA</div>
                  ) : null}
                </div>
              );
            })}
          </div>
          
          {/* Legend */}
          <div className="flex flex-wrap gap-4 justify-center mt-6">
            <div className="flex items-center">
              <div className="w-4 h-4 bg-[#332771] rounded-full mr-2"></div>
              <span>Present</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 bg-red-500 rounded-full mr-2"></div>
              <span>Absent</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 bg-yellow-500 rounded-full mr-2"></div>
              <span>Leave</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 bg-orange-500 rounded-full mr-2"></div>
              <span>Incomplete</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 bg-gray-300 rounded-full mr-2"></div>
              <span>Weekend</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 bg-gray-200 rounded-full mr-2"></div>
              <span>Upcoming</span>
            </div>
          </div>
          
          {/* Daily Detail */}
          <div className="mt-8">
            <h3 className="text-xl font-semibold mb-4">Daily Details</h3>
            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Day</th>
                    <th>Status</th>
                    <th>Check-in</th>
                    <th>Check-out</th>
                    <th>Work Hours</th>
                  </tr>
                </thead>
                <tbody>
                  {calendarData.map(day => {
                    // Check for weekend or missing data
                    const isWeekend = day.dayOfWeek === 0 || day.dayOfWeek === 6;
                    const dateObj = new Date(day.date);
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const isPastDate = dateObj < today;
                    const isFutureDate = dateObj > today;
                    const isMissingData = !day.attendance && !day.leave && isPastDate && day.status !== "incomplete";
                    
                    // Determine row color
                    let rowClass = "";
                    if (isWeekend) {
                      rowClass = "bg-gray-100";
                    } else if (isFutureDate) {
                      rowClass = "bg-gray-50";
                    } else if (day.status === "present") {
                      rowClass = "bg-blue-50";
                    } else if (isMissingData) {
                      rowClass = "bg-gray-100 border border-red-200";
                    } else if (day.status === "absent") {
                      rowClass = "bg-red-50";
                    } else if (day.status === "leave") {
                      rowClass = "bg-yellow-50";
                    } else if (day.status === "incomplete") {
                      rowClass = "bg-orange-50";
                    }
                    
                    return (
                      <tr key={day.date} className={rowClass}>
                        <td>{day.date}</td>
                        <td>{day.dayName}</td>
                        <td className="capitalize">
                          {isWeekend ? "NA (Weekend)" : isFutureDate ? "Upcoming" : isMissingData ? "NA (Missing Data)" : day.status}
                        </td>
                        <td>{isWeekend || isFutureDate || isMissingData ? "N/A" : day.attendance ? formatTime(day.attendance.checkIn) : "N/A"}</td>
                        <td>{isWeekend || isFutureDate || isMissingData ? "N/A" : day.attendance ? formatTime(day.attendance.checkOut) : "N/A"}</td>
                        <td>{isWeekend || isFutureDate || isMissingData ? "N/A" : day.attendance ? formatWorkHours(day.attendance.workHours) : "N/A"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default MonthlyAttendance; 
