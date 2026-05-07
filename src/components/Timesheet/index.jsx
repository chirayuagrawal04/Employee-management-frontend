import { useState, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import XLSX from "xlsx-js-style";
import apiService from "../../api/services";
import useAuthStore from "../../store/Auth";

const Timesheet = () => {
  const user = useAuthStore((state) => state.user);
  const MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const DAY_NAMES = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [selectedDay, setSelectedDay] = useState(null);
  const [entries, setEntries] = useState({});
  const [holidays, setHolidays] = useState([]);
  const [overtimeMode, setOvertimeMode] = useState(false);
  const [syncStatus, setSyncStatus] = useState("online");
  const [isLoading, setIsLoading] = useState(false);
  const [editingCell, setEditingCell] = useState(null); // { day, field }
  const [editValue, setEditValue] = useState("");
  const [showIncompleteExportPopup, setShowIncompleteExportPopup] = useState(false);
  const entrySectionRef = useRef(null);
  const MAX_TASK_TEXT_LENGTH = 3200;

  const pad2 = (value) => String(value).padStart(2, "0");
  const normalizeStatus = (value) =>
    value === "Select status" || value == null ? "" : String(value);
  const normalizeAttendanceValue = (value) =>
    String(value || "").trim().toLowerCase() === "leave" ? "Leave" : "Present";
  const isLeaveAttendanceValue = (value) =>
    String(value || "")
      .trim()
      .toLowerCase() === "leave";
  const normalizeWorkingDayClockedValue = (value) =>
    String(value || "").trim().toLowerCase() === "no" ? "No" : "Yes";
  const normalizeOffDayClockedHours = (value) => {
    const parsedValue = Number.parseInt(String(value || "").trim(), 10);
    if (Number.isInteger(parsedValue) && parsedValue >= 2 && parsedValue <= 12) {
      return String(parsedValue);
    }
    return "2";
  };
  const validateTaskFieldLengths = (taskValue, taskDetailsValue) => {
    if (String(taskValue ?? "").length > MAX_TASK_TEXT_LENGTH) {
      toast.error("Task / Issue cannot exceed 3200 characters");
      return false;
    }

    if (String(taskDetailsValue ?? "").length > MAX_TASK_TEXT_LENGTH) {
      toast.error("Task details cannot exceed 3200 characters");
      return false;
    }

    return true;
  };

  const formatDateKey = (year, month, day) =>
    `${year}-${pad2(month + 1)}-${pad2(day)}`;

  const getDateParts = (value) => {
    if (!value) return null;

    if (value instanceof Date && !Number.isNaN(value.getTime())) {
      return {
        year: value.getFullYear(),
        month: value.getMonth(),
        day: value.getDate(),
      };
    }

    const valueString = String(value);
    const dateOnly = valueString.split("T")[0];
    const isoDateMatch = dateOnly.match(/^(\d{4})-(\d{2})-(\d{2})$/);

    if (isoDateMatch) {
      return {
        year: Number(isoDateMatch[1]),
        month: Number(isoDateMatch[2]) - 1,
        day: Number(isoDateMatch[3]),
      };
    }

    const parsedDate = new Date(valueString);
    if (Number.isNaN(parsedDate.getTime())) return null;

    return {
      year: parsedDate.getFullYear(),
      month: parsedDate.getMonth(),
      day: parsedDate.getDate(),
    };
  };

  const hasTaskDetails = (entry) => Boolean(entry?.taskDetails?.trim());

  const [formData, setFormData] = useState({
    project: "",
    task: "",
    taskDetails: "",
    status: "",
    attendance: "Present",
    clocked: "Yes",
    remark: "",
  });

  useEffect(() => {
    loadTimesheetData();
    loadHolidaysData();
  }, [currentMonth, currentYear]);

  useEffect(() => {
    const selectedDate =
      selectedDay != null ? new Date(currentYear, currentMonth, selectedDay) : null;
    const isSelectedOffDay = selectedDate ? isOffDayDate(selectedDate) : false;

    if (selectedDay && entries[selectedDay]) {
      const currentEntry = entries[selectedDay];
      const isLeaveEntry = isLeaveAttendanceValue(currentEntry?.attendance);

      setFormData({
        project: isLeaveEntry ? "" : currentEntry?.project || "",
        task: isLeaveEntry ? "" : currentEntry?.task || "",
        taskDetails: isLeaveEntry ? "" : currentEntry?.taskDetails || "",
        status: isLeaveEntry ? "" : normalizeStatus(currentEntry?.status),
        attendance: normalizeAttendanceValue(currentEntry?.attendance),
        clocked: isLeaveEntry
          ? ""
          : isSelectedOffDay
          ? normalizeOffDayClockedHours(currentEntry?.clocked)
          : normalizeWorkingDayClockedValue(currentEntry?.clocked),
        remark: isLeaveEntry ? "" : currentEntry?.remark || "",
      });
    } else {
      resetForm(isSelectedOffDay);
    }
  }, [selectedDay, entries, currentYear, currentMonth, holidays]);

  useEffect(() => {
    if (selectedDay && entrySectionRef.current) {
      entrySectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [selectedDay]);

  const loadTimesheetData = async () => {
    try {
      setIsLoading(true);
      setSyncStatus("syncing");
      const response = await apiService.timesheet.getMonthlyEntries(
        currentYear,
        currentMonth + 1
      );

      if (response?.success) {
        const entriesMap = {};
        response.data.forEach((entry) => {
          const dateParts = getDateParts(entry?.date);
          if (!dateParts) return;
          entriesMap[dateParts.day] = entry;
        });
        setEntries(entriesMap);
        setSyncStatus("online");
      }
    } catch (error) {
      console.error("Failed to load timesheet:", error);
      setSyncStatus("offline");
      toast.error("Failed to load timesheet data");
    } finally {
      setIsLoading(false);
    }
  };

  const loadHolidaysData = async () => {
    try {
      const response = await apiService.holidays.getHolidays(`year=${currentYear}`);
      if (response?.success) {
        setHolidays(response.data);
      }
    } catch (error) {
      console.error("Failed to load holidays:", error);
    }
  };

  const resetForm = (isOffDaySelection = false) => {
    setFormData({
      project: "",
      task: "",
      taskDetails: "",
      status: "",
      attendance: "Present",
      clocked: isOffDaySelection ? "2" : "Yes",
      remark: "",
    });
  };

  const isWeekend = (date) => {
    const wd = date.getDay();
    return wd === 0 || wd === 6;
  };

  const isHolidayDisabled = (date) => {
    return holidays.some((holiday) => {
      const holidayDate = getDateParts(holiday?.date);
      if (!holidayDate) return false;
      return (
        holidayDate.day === date.getDate() &&
        holidayDate.month === date.getMonth() &&
        holidayDate.year === date.getFullYear()
      );
    });
  };

  const isOffDayDate = (date) => isWeekend(date) || isHolidayDisabled(date);

  const getTodayAtMidnight = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  };

  const getOldestAllowedDate = () => {
    const oldestAllowedDate = getTodayAtMidnight();
    oldestAllowedDate.setDate(oldestAllowedDate.getDate() - 40);
    return oldestAllowedDate;
  };

  const getWorkingDays = () => {
    const dim = new Date(currentYear, currentMonth + 1, 0).getDate();
    let count = 0;
    for (let d = 1; d <= dim; d++) {
      const date = new Date(currentYear, currentMonth, d);
      if (!isWeekend(date) && !isHolidayDisabled(date)) {
        count++;
      }
    }
    return count;
  };

  const getLoggedDays = () => {
    return Object.keys(entries).filter((d) => {
      const date = new Date(currentYear, currentMonth, parseInt(d));
      return !isWeekend(date) && !isHolidayDisabled(date) && hasTaskDetails(entries[d]);
    }).length;
  };

  const getOvertimeDaysLogged = () => {
    return Object.keys(entries).filter((d) => {
      const date = new Date(currentYear, currentMonth, parseInt(d));
      return (isWeekend(date) || isHolidayDisabled(date)) && hasTaskDetails(entries[d]);
    }).length;
  };

  const toggleOvertimeMode = () => {
    setOvertimeMode((prevMode) => {
      const nextMode = !prevMode;

      // If overtime is being disabled, clear current date selection
      // so the entry section collapses unless the user explicitly selects again.
      if (!nextMode) {
        setSelectedDay(null);
      }

      return nextMode;
    });
  };

  const changeMonth = (delta) => {
    let newMonth = currentMonth + delta;
    let newYear = currentYear;

    if (newMonth > 11) {
      newMonth = 0;
      newYear++;
    } else if (newMonth < 0) {
      newMonth = 11;
      newYear--;
    }

    setCurrentMonth(newMonth);
    setCurrentYear(newYear);
    setSelectedDay(null);
  };

  const saveEntry = async () => {
    const selectedDate = new Date(currentYear, currentMonth, selectedDay);
    const isSelectedOffDay = isOffDayDate(selectedDate);
    const today = getTodayAtMidnight();
    const oldestAllowedDate = getOldestAllowedDate();

    if (selectedDate > today) {
      toast.error("Future dates are disabled");
      return;
    }

    if (selectedDate < oldestAllowedDate) {
      toast.error("Dates older than 40 days are disabled");
      return;
    }

    const isLeaveEntry = isLeaveAttendanceValue(formData.attendance);
    const taskRawValue = isLeaveEntry ? "" : formData.task;
    const taskDetailsRawValue = isLeaveEntry ? "" : formData.taskDetails;
    const projectValue = isLeaveEntry ? "" : formData.project?.trim();
    const taskValue = isLeaveEntry ? "" : String(formData.task || "").trim();
    const taskDetailsValue = isLeaveEntry
      ? ""
      : String(formData.taskDetails || "").trim();
    const clockedValue = isLeaveEntry
      ? ""
      : isSelectedOffDay
      ? normalizeOffDayClockedHours(formData.clocked)
      : normalizeWorkingDayClockedValue(formData.clocked);

    if (!isLeaveEntry && !validateTaskFieldLengths(taskRawValue, taskDetailsRawValue)) {
      return;
    }

    if (!isLeaveEntry && !projectValue) {
      toast.error("Please enter project name");
      return;
    }

    if (!isLeaveEntry && !taskValue) {
      toast.error("Please enter task / issue name");
      return;
    }

    if (!isLeaveEntry && !taskDetailsValue) {
      toast.error("Please enter task / issue details");
      return;
    }

    setSyncStatus("syncing");

    try {
      const dateString = formatDateKey(currentYear, currentMonth, selectedDay);

      const payload = {
        date: dateString,
        project: projectValue,
        task: taskValue,
        taskDetails: taskDetailsValue,
        status: isLeaveEntry ? "" : normalizeStatus(formData.status),
        attendance: formData.attendance,
        clocked: clockedValue,
        remark: isLeaveEntry ? "" : formData.remark,
      };

      const response = await apiService.timesheet.createOrUpdateEntry(payload);

      if (response?.success) {
        const newEntries = { ...entries };
        newEntries[selectedDay] = response.data;
        setEntries(newEntries);
        setSyncStatus("online");
        toast.success("Saved");

        if (overtimeMode) {
          setOvertimeMode(false);
          setSelectedDay(null);
        }
      }
    } catch (error) {
      console.error("Error saving entry:", error);
      setSyncStatus("offline");
      toast.error(error?.message || "Save failed");
    }
  };

  const deleteEntry = async () => {
    if (!confirm("Clear this entry?")) return;

    setSyncStatus("syncing");

    try {
      const entryToDelete = entries[selectedDay];
      if (!entryToDelete?._id) {
        toast.error("Cannot delete: entry not found");
        return;
      }

      const response = await apiService.timesheet.deleteEntry(entryToDelete._id);

      if (response?.success) {
        const newEntries = { ...entries };
        delete newEntries[selectedDay];
        setEntries(newEntries);
        setSyncStatus("online");
        toast.success("Cleared");
        setSelectedDay(null);
      }
    } catch (error) {
      console.error("Error deleting entry:", error);
      setSyncStatus("offline");
      toast.error(error?.message || "Delete failed");
    }
  };

  const startCellEdit = (day, field, value) => {
    setEditingCell({ day, field });
    setEditValue(value);
  };

  const cancelCellEdit = () => {
    setEditingCell(null);
    setEditValue("");
  };

  const saveCellEdit = async (day, field) => {
    if (!entries[day]) return;

    const entry = entries[day];
    const updatedEntry = {
      ...entry,
      [field]: editValue,
    };

    if (!validateTaskFieldLengths(updatedEntry.task, updatedEntry.taskDetails)) {
      return;
    }

    try {
      setSyncStatus("syncing");
      const payload = {
        date: formatDateKey(currentYear, currentMonth, day),
        project: updatedEntry.project,
        task: updatedEntry.task,
        taskDetails: updatedEntry.taskDetails,
        status: normalizeStatus(updatedEntry.status),
        attendance: updatedEntry.attendance,
        clocked: updatedEntry.clocked,
        remark: updatedEntry.remark,
      };

      const response = await apiService.timesheet.createOrUpdateEntry(payload);

      if (response?.success) {
        const newEntries = { ...entries };
        newEntries[day] = response.data;
        setEntries(newEntries);
        setSyncStatus("online");
        toast.success("Updated");
        setEditingCell(null);
      }
    } catch (error) {
      console.error("Error updating entry:", error);
      setSyncStatus("offline");
      toast.error(error?.message || "Update failed");
    }
  };

  const compileSheet = () => {
    try {
      const dim = new Date(currentYear, currentMonth + 1, 0).getDate();
      const highlightRows = [];
      const exportedSheetNameRaw =
        user?.personalInfo?.firstName?.trim() || "Timesheet";
      const exportedSheetName =
        exportedSheetNameRaw.replace(/[\\/*?:[\]]/g, "").slice(0, 31) || "Timesheet";
      const sheetData = [
        [
          "Date",
          "Attendance",
          "Clocked 9 Hours",
          "Project",
          "Task",
          "Task Details",
          "Issue Status",
          "Remark, If any",
        ],
      ];

      for (let d = 1; d <= dim; d++) {
        const date = new Date(currentYear, currentMonth, d);
        const entry = entries[d];
        const excelDateValue = Date.UTC(currentYear, currentMonth, d) / 86400000 + 25569;

        const isWeekendDay = isWeekend(date);
        const isHolidayDay = isHolidayDisabled(date);
        const isLeaveDay = String(entry?.attendance || "")
          .trim()
          .toLowerCase() === "leave";
        const attendanceValue = isHolidayDay
          ? "Holiday"
          : isWeekendDay
          ? "Weekend"
          : normalizeAttendanceValue(entry?.attendance);
        const clockedValue = isLeaveDay
          ? ""
          : isHolidayDay || isWeekendDay
          ? `${normalizeOffDayClockedHours(entry?.clocked)} hours`
          : normalizeWorkingDayClockedValue(entry?.clocked);
        const shouldHighlightRow = isHolidayDay || isWeekendDay || isLeaveDay;
        highlightRows.push(shouldHighlightRow);

        if (entry) {
          const e = entry;
          sheetData.push([
            excelDateValue,
            attendanceValue,
            clockedValue,
            e.project || "",
            e.task || "",
            e.taskDetails || "",
            normalizeStatus(e.status),
            e.remark || "",
          ]);
        } else if (isHolidayDay || isWeekendDay) {
          sheetData.push([excelDateValue, attendanceValue, "NA", "", "", "", "", ""]);
        } else {
          sheetData.push([excelDateValue, "", "", "", "", "", "", ""]);
        }
      }

      const ws = XLSX.utils.aoa_to_sheet(sheetData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, exportedSheetName);

      const maxWidth = [18, 12, 12, 12, 15, 25, 15, 20];
      ws["!cols"] = maxWidth.map((width) => ({ wch: width }));
      const centeredWrapAlignment = {
        horizontal: "center",
        vertical: "center",
        wrapText: true,
      };

      const headerStyle = {
        font: { color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: "4472C4" } },
        alignment: centeredWrapAlignment,
        border: {
          top: { style: "thin" },
          bottom: { style: "thin" },
          left: { style: "thin" },
          right: { style: "thin" },
        },
      };

      const specialDayStyle = {
        alignment: centeredWrapAlignment,
        fill: { fgColor: { rgb: "FCE5D8" } },
      };

      for (let r = 0; r < sheetData.length; r++) {
        for (let c = 0; c < 8; c++) {
          const cellAddress = XLSX.utils.encode_cell({ r, c });
          if (!ws[cellAddress]) ws[cellAddress] = { v: "" };
          if (r === 0) {
            ws[cellAddress].s = headerStyle;
          } else if (highlightRows[r - 1]) {
            ws[cellAddress].s = specialDayStyle;
          } else {
            ws[cellAddress].s = { alignment: centeredWrapAlignment };
          }

          if (r > 0 && c === 0) {
            ws[cellAddress].t = "n";
            ws[cellAddress].z = "dd-mmm-yy";
          }
        }
      }

      const fileName = `Mindefy_Timesheet_${MONTHS[currentMonth]}_${currentYear}.xlsx`;
      XLSX.writeFile(wb, fileName);

      toast.success("Excel file downloaded");
    } catch (e) {
      toast.error("Failed to generate Excel file");
      console.error(e);
    }
  };

  const renderCalendar = () => {
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const dim = new Date(currentYear, currentMonth + 1, 0).getDate();
    const offset = firstDay === 0 ? 6 : firstDay - 1;
    const today = getTodayAtMidnight();
    const oldestAllowedDate = getOldestAllowedDate();
    const days = [];

    for (let i = 0; i < offset; i++) {
      days.push(
        <div
          key={`empty-${i}`}
          className="aspect-[5/4] rounded-lg border border-transparent"
        ></div>
      );
    }

    for (let d = 1; d <= dim; d++) {
      const date = new Date(currentYear, currentMonth, d);
      const isFutureDate = date > today;
      const isOlderThanAllowed = date < oldestAllowedDate;
      const isOutOfAllowedRange = isFutureDate || isOlderThanAllowed;
      const isToday =
        today.getFullYear() === currentYear &&
        today.getMonth() === currentMonth &&
        today.getDate() === d;
      const isWknd = isWeekend(date);
      const isHldy = isHolidayDisabled(date);
      const isNonWorkingDay = isWknd || isHldy;
      const isWorkingDay = !isNonWorkingDay;
      const hasEntry = hasTaskDetails(entries[d]);
      const isOTEntry = isNonWorkingDay && hasEntry;
      const isSelected = selectedDay === d;
      const isOTAvailable = isNonWorkingDay && overtimeMode && !hasEntry;

      const isClickable = !isOutOfAllowedRange && (overtimeMode
        ? isNonWorkingDay
        : isWorkingDay || isOTEntry);

      const cellClasses = [
        "aspect-[5/4]",
        "rounded-lg",
        "border",
        "relative",
        "flex",
        "items-center",
        "justify-center",
        "transition-colors",
        "duration-150",
        isClickable ? "cursor-pointer" : "cursor-default",
      ];

      if (isOutOfAllowedRange) {
        cellClasses.push("bg-gray-100", "border-gray-200", "border-dashed", "cursor-not-allowed", "opacity-60");
      } else if (overtimeMode && isNonWorkingDay) {
        cellClasses.push("bg-orange-100", "border-orange-500");
      } else if (isNonWorkingDay) {
        cellClasses.push("bg-gray-50", "border-gray-200", "border-dashed");
      } else {
        cellClasses.push("bg-white", "border-gray-200");
      }

      if (isClickable) {
        if (overtimeMode && isNonWorkingDay) {
          cellClasses.push("hover:bg-orange-200");
        } else {
          cellClasses.push("hover:bg-gray-50");
        }
      }

      if (isToday && !(overtimeMode && isNonWorkingDay)) {
        cellClasses.push("bg-indigo-50", "border-indigo-300");
      }

      if (hasEntry && !isNonWorkingDay) {
        cellClasses.push("border-indigo-400");
      }

      if (!overtimeMode && (isOTEntry || isOTAvailable)) {
        cellClasses.push("bg-amber-50", "border-amber-400");
      }

      if (overtimeMode && isWorkingDay) {
        cellClasses.push("cursor-not-allowed", "opacity-50", "bg-gray-100", "border-gray-200");
      }

      if (isSelected && !isOutOfAllowedRange) {
        if (overtimeMode && isNonWorkingDay) {
          cellClasses.push("ring-2", "ring-orange-500", "border-orange-500");
        } else {
          cellClasses.push("bg-indigo-50", "border-[#332771]", "ring-1", "ring-[#332771]");
        }
      }

      const dayNumClasses = [
        "text-sm",
        "font-medium",
        isNonWorkingDay ? "text-gray-400" : "text-gray-700",
      ];

      if (isToday || isSelected) dayNumClasses.push("text-[#332771]");
      if (overtimeMode && isNonWorkingDay) dayNumClasses.push("text-orange-600");

      days.push(
        <div
          key={`day-${d}`}
          className={cellClasses.join(" ")}
          onClick={() => isClickable && setSelectedDay(d)}
        >
          <div className={dayNumClasses.join(" ")}>{d}</div>
          {hasEntry && !isNonWorkingDay && (
            <span className="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-[#332771]"></span>
          )}
          {isOTEntry && (
            <span className="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-amber-500"></span>
          )}
        </div>
      );
    }

    return days;
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    const selectedDate =
      selectedDay != null ? new Date(currentYear, currentMonth, selectedDay) : null;
    const isSelectedOffDay = selectedDate ? isOffDayDate(selectedDate) : false;

    if (name === "attendance") {
      if (isLeaveAttendanceValue(value)) {
        setFormData((prev) => ({
          ...prev,
          attendance: value,
          clocked: "",
          project: "",
          task: "",
          taskDetails: "",
          status: "",
          remark: "",
        }));
        return;
      }

      setFormData((prev) => ({
        ...prev,
        attendance: value,
        clocked: prev.clocked || (isSelectedOffDay ? "2" : "Yes"),
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const workingDays = getWorkingDays();
  const loggedDays = getLoggedDays();
  const remainingDays = Math.max(0, workingDays - loggedDays);
  const overtimeDaysLogged = getOvertimeDaysLogged();
  const handleExport = () => {
    if (loggedDays < workingDays) {
      setShowIncompleteExportPopup(true);
      return;
    }

    compileSheet();
  };
  const closeIncompleteExportPopup = () => {
    setShowIncompleteExportPopup(false);
  };
  const downloadAnyway = () => {
    setShowIncompleteExportPopup(false);
    compileSheet();
  };
  const cardClassName = "rounded-lg border border-gray-200 bg-white shadow-sm";
  const fieldClassName =
    "w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500";
  const labelClassName = "block text-sm font-medium text-gray-700 mb-1";
  const tableHeaderClassName =
    "px-4 py-3 text-left text-xs font-medium text-white uppercase tracking-wider";
  const tableCellClassName = "px-4 py-3 whitespace-nowrap text-sm text-gray-600";
  const isLeaveAttendance = isLeaveAttendanceValue(formData.attendance);
  const selectedDateForForm =
    selectedDay != null ? new Date(currentYear, currentMonth, selectedDay) : null;
  const isSelectedOffDay = selectedDateForForm ? isOffDayDate(selectedDateForForm) : false;
  const disabledFieldClassName = isLeaveAttendance
    ? "bg-gray-100 text-gray-500 cursor-not-allowed"
    : "";
  const savedEntryDays = Object.keys(entries)
    .map((day) => Number(day))
    .filter((day) => Number.isInteger(day))
    .sort((a, b) => a - b);

  return (
    <div className="container mx-auto max-w-5xl px-3 py-4 font-poppins">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h1 className="text-sm md:text-xl font-bold text-[#332771]">Timesheet</h1>
        <button
          className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#332771] px-3 text-xs font-medium text-white transition hover:bg-[#241c50]"
          onClick={handleExport}
          title="Export timesheet"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <path d="M14 3h7v7" />
            <path d="m10 14 11-11" />
            <path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5" />
          </svg>
          <span>Export</span>
        </button>
      </div>

      <div className={`${cardClassName} mb-3 p-3`}>
        <div className="flex items-center justify-between">
          <button
            className="btn btn-sm bg-[#332771] text-white hover:bg-[#261f53] border-none"
            onClick={() => changeMonth(-1)}
            title="Previous month"
          >
            &#8249; Previous
          </button>
          <h2 className="text-lg font-semibold">
            {MONTHS[currentMonth]} {currentYear}
          </h2>
          <button
            className="btn btn-sm bg-[#332771] text-white hover:bg-[#261f53] border-none"
            onClick={() => changeMonth(1)}
            title="Next month"
          >
            Next &#8250;
          </button>
        </div>
      </div>

      <div className="mb-3 grid grid-cols-1 gap-2 md:grid-cols-3">
        <div className={`${cardClassName} p-3 text-center`}>
          <div className="text-2xl font-semibold text-gray-900">{workingDays}</div>
          <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
            Working days
          </div>
        </div>
        <div className={`${cardClassName} p-3 text-center`}>
          <div className="text-2xl font-semibold text-[#332771]">
            {loggedDays}
            <span className="ml-1.5 inline-flex items-center rounded-full bg-orange-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
              +{overtimeDaysLogged}
            </span>
          </div>
          <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-gray-500">Logged</div>
        </div>
        <div className={`${cardClassName} p-3 text-center`}>
          <div className="text-2xl font-semibold text-amber-500">{remainingDays}</div>
          <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
            Remaining
          </div>
        </div>
      </div>

      <div className={`${cardClassName} mb-3 p-3`}>
        <div className="mx-auto mb-1.5 grid w-full grid-cols-7 gap-1.5 md:max-w-4xl">
          <span className="text-center text-[10px] font-semibold uppercase text-gray-500">M</span>
          <span className="text-center text-[10px] font-semibold uppercase text-gray-500">T</span>
          <span className="text-center text-[10px] font-semibold uppercase text-gray-500">W</span>
          <span className="text-center text-[10px] font-semibold uppercase text-gray-500">T</span>
          <span className="text-center text-[10px] font-semibold uppercase text-gray-500">F</span>
          <span className="text-center text-[10px] font-semibold uppercase text-gray-400">S</span>
          <span className="text-center text-[10px] font-semibold uppercase text-gray-400">S</span>
        </div>
        <div className="mx-auto grid w-full grid-cols-7 gap-1.5 md:max-w-4xl">
          {isLoading ? (
            <div className="col-span-7 py-6 text-center text-sm text-gray-500">Loading...</div>
          ) : (
            renderCalendar()
          )}
        </div>
      </div>

      <div className="mb-3 flex justify-center">
        <button
          className={`w-full max-w-[220px] rounded-md border px-3 py-2 text-sm font-medium text-white transition ${
            overtimeMode
              ? "border-orange-600 bg-orange-600 hover:bg-orange-700"
              : "border-orange-500 bg-orange-500 hover:bg-orange-600"
          }`}
          onClick={toggleOvertimeMode}
          title={overtimeMode ? "Disable overtime" : "Enable overtime"}
          aria-pressed={overtimeMode}
        >
          <span className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2">
              <span>Enable Off Days</span>
              {overtimeMode && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white/30 px-1.5 text-xs font-semibold">
                  {overtimeDaysLogged > 0 ? overtimeDaysLogged : "ON"}
                </span>
              )}
            </span>
            <span
              className={`relative ml-2 inline-flex h-5 w-10 items-center rounded-full border transition ${
                overtimeMode
                  ? "border-[#332771] bg-[#332771]"
                  : "border-[#8b82b6] bg-[#c8c2df]"
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${
                  overtimeMode ? "translate-x-5" : "translate-x-1"
                }`}
              ></span>
            </span>
          </span>
        </button>
      </div>

      <div className="mb-3">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-2.5 py-1 text-xs text-gray-600 shadow-sm">
          <div
            className={`h-2 w-2 rounded-full ${
              syncStatus === "online"
                ? "bg-green-500"
                : syncStatus === "syncing"
                ? "bg-amber-500 animate-pulse"
                : "bg-gray-400"
            }`}
          ></div>
          <span className="font-medium">
            {syncStatus === "online"
              ? "synced"
              : syncStatus === "syncing"
              ? "syncing..."
              : "offline"}
          </span>
        </div>
      </div>

      <div ref={entrySectionRef} className={`${cardClassName} mb-4 p-3`}>
        {!selectedDay ? (
          <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-5 text-center text-xs leading-6 text-gray-500">
            {overtimeMode ? (
              <>
                Select a weekend day
                <br />
                to log overtime
              </>
            ) : (
              <>
                Select a working day
                <br />
                to log your task / issue
              </>
            )}
            {overtimeMode && <div className="mt-2 text-xs font-medium text-amber-600">Overtime mode enabled</div>}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="mb-2 flex items-center justify-between gap-3">
              <div>
                <div className="text-base font-semibold text-gray-900">
                  {selectedDay} {MONTHS[currentMonth]} {currentYear}
                </div>
                <div className="text-xs uppercase tracking-wider text-gray-500">
                  {DAY_NAMES[new Date(currentYear, currentMonth, selectedDay).getDay()]}
                </div>
              </div>
              {hasTaskDetails(entries[selectedDay]) && (
                <button
                  className="rounded-md border border-red-300 bg-white px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
                  onClick={deleteEntry}
                >
                  Remove Entry
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div>
                <label className={labelClassName}>Attendance</label>
                <select className={fieldClassName} name="attendance" value={formData.attendance} onChange={handleFormChange}>
                  <option value="Present">Present</option>
                  <option value="Leave">Leave</option>
                </select>
              </div>
              <div>
                <label className={labelClassName}>
                  {isSelectedOffDay ? "Clocked Hours" : "Clocked 9 hours"}
                </label>
                <select
                  className={`${fieldClassName} ${disabledFieldClassName}`}
                  name="clocked"
                  value={formData.clocked}
                  onChange={handleFormChange}
                  disabled={isLeaveAttendance}
                >
                  <option value="" disabled>
                    Not applicable
                  </option>
                  {isSelectedOffDay ? (
                    Array.from({ length: 11 }, (_, index) => {
                      const hour = String(index + 2);
                      return (
                        <option key={hour} value={hour}>
                          {hour}
                        </option>
                      );
                    })
                  ) : (
                    <>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </>
                  )}
                </select>
              </div>
            </div>

            <div>
              <label className={labelClassName}>Project</label>
              <input
                className={`${fieldClassName} ${disabledFieldClassName}`}
                type="text"
                name="project"
                value={formData.project}
                onChange={handleFormChange}
                placeholder="Project Name"
                disabled={isLeaveAttendance}
              />
            </div>

            <div>
              <label className={labelClassName}>Task / Issue</label>
              <textarea
                className={`${fieldClassName} ${disabledFieldClassName} min-h-20`}
                name="task"
                value={formData.task}
                onChange={handleFormChange}
                placeholder="Task / Issue Name"
                disabled={isLeaveAttendance}
                maxLength={MAX_TASK_TEXT_LENGTH}
              ></textarea>
            </div>

            <div>
              <label className={labelClassName}>Task details</label>
              <textarea
                className={`${fieldClassName} ${disabledFieldClassName} min-h-36`}
                name="taskDetails"
                value={formData.taskDetails}
                onChange={handleFormChange}
                placeholder="Describe what you worked on today in 2-3 lines..."
                disabled={isLeaveAttendance}
                rows={7}
                maxLength={MAX_TASK_TEXT_LENGTH}
              ></textarea>
            </div>

            <div>
              <label className={labelClassName}>Issue Status</label>
              <select
                className={`${fieldClassName} ${disabledFieldClassName}`}
                name="status"
                value={formData.status}
                onChange={handleFormChange}
                disabled={isLeaveAttendance}
              >
                <option value="" disabled>
                  Select status
                </option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="On Hold">On Hold</option>
              </select>
            </div>

            <div>
              <label className={labelClassName}>Remark (optional)</label>
              <input
                className={`${fieldClassName} ${disabledFieldClassName}`}
                type="text"
                name="remark"
                value={formData.remark}
                onChange={handleFormChange}
                placeholder="Any notes..."
                disabled={isLeaveAttendance}
              />
            </div>

            <button
              className="w-full rounded-md bg-[#332771] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#241c50]"
              onClick={saveEntry}
            >
              Save entry
            </button>
          </div>
        )}
      </div>

      <div>
        <h3 className="mb-2 text-xl font-semibold text-[#332771]">Timesheet Entries</h3>
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow">
          <table className="min-w-full">
            <thead className="bg-[#332771]">
              <tr>
                <th className={tableHeaderClassName}>Date</th>
                <th className={tableHeaderClassName}>Project</th>
                <th className={tableHeaderClassName}>Task</th>
                <th className={`${tableHeaderClassName} min-w-[28rem]`}>Task details</th>
                <th className={tableHeaderClassName}>Remark</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {savedEntryDays.length === 0 ? (
                <tr>
                  <td className="px-4 py-6 text-center text-sm text-gray-500" colSpan={5}>
                    No timesheet entries saved for this month.
                  </td>
                </tr>
              ) : (
                savedEntryDays.map((day) => {
                const entry = entries[day];
                const date = new Date(currentYear, currentMonth, day);
                const dateStr = date.toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                });
                const isWeekendDay = date.getDay() === 0 || date.getDay() === 6;
                const isHldy = isHolidayDisabled(date);
                const isNonWorkingDay = isWeekendDay || isHldy;
                const isOT = isNonWorkingDay && hasTaskDetails(entry);

                return (
                  <tr
                    key={day}
                    className={`hover:bg-gray-50 ${!entry ? "bg-gray-50" : ""} ${
                      isNonWorkingDay && !isOT ? "bg-slate-50" : ""
                    } ${isOT ? "bg-amber-50" : ""}`}
                  >
                    <td className={tableCellClassName}>{dateStr}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                      {entry?.project || ""}
                    </td>
                    <td className={tableCellClassName}>{entry?.task || ""}</td>
                    <td className="min-w-[28rem] max-w-[42rem] px-4 py-3 text-sm text-gray-600 whitespace-normal break-words">
                      {entry?.taskDetails || ""}
                    </td>
                    <td className={tableCellClassName}>{entry?.remark || ""}</td>
                  </tr>
                );
              })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showIncompleteExportPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-lg bg-white p-5 shadow-xl">
            <h4 className="text-base font-semibold text-gray-900">Incomplete Timesheet</h4>
            <p className="mt-2 text-sm text-gray-600">
              You have not entered task details for all working days.
              {` ${remainingDays} working day${remainingDays === 1 ? "" : "s"} are still pending.`}
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                className="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                onClick={closeIncompleteExportPopup}
              >
                Cancel
              </button>
              <button
                className="rounded-md bg-[#332771] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#241c50]"
                onClick={downloadAnyway}
              >
                Download anyway
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Timesheet;

