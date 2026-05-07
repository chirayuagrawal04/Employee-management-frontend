import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import apiService from "../../api/services";
import "./timesheet-admin.css";

const TimesheetAdminDashboard = () => {
  const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [timesheets, setTimesheets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");

  useEffect(() => {
    loadTimesheets();
  }, [currentMonth, currentYear]);

  const loadTimesheets = async () => {
    try {
      setLoading(true);
      const response = await apiService.timesheet.getAllEntries(
        currentYear,
        currentMonth + 1
      );

      if (response?.success) {
        setTimesheets(response.data || []);
      }
    } catch (error) {
      console.error("Failed to load timesheets:", error);
      toast.error("Failed to load timesheet data");
      setTimesheets([]);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (entryId) => {
    try {
      const response = await apiService.timesheet.approveEntry(entryId);
      if (response?.success) {
        toast.success("Entry approved!");
        loadTimesheets();
      }
    } catch (error) {
      toast.error("Failed to approve entry");
    }
  };

  const handleReject = async (entryId) => {
    if (!rejectionReason.trim()) {
      toast.error("Please provide a rejection reason");
      return;
    }

    try {
      const response = await apiService.timesheet.rejectEntry(entryId, {
        rejectionReason,
      });
      if (response?.success) {
        toast.success("Entry rejected!");
        setSelectedEntry(null);
        setRejectionReason("");
        loadTimesheets();
      }
    } catch (error) {
      toast.error("Failed to reject entry");
    }
  };

  const getFilteredTimesheets = () => {
    if (filterStatus === "all") return timesheets;
    return timesheets.filter((ts) => ts.approvalStatus === filterStatus);
  };

  const getStatusBadge = (status) => {
    const statusClass = `badge-${status.toLowerCase()}`;
    return <span className={`ts-badge ${statusClass}`}>{status}</span>;
  };

  const filteredData = getFilteredTimesheets();

  return (
    <div className="ts-admin-dashboard">
      <div className="ts-admin-header">
        <h1>Timesheet Management</h1>
        <div className="ts-admin-controls">
          <button onClick={() => setCurrentMonth(currentMonth - 1)}>
            ← Previous
          </button>
          <span>
            {MONTHS[currentMonth]} {currentYear}
          </span>
          <button onClick={() => setCurrentMonth(currentMonth + 1)}>
            Next →
          </button>
        </div>
      </div>

      <div className="ts-admin-filters">
        <label>Filter by Status:</label>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="all">All</option>
          <option value="Draft">Draft</option>
          <option value="Submitted">Submitted</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <div className="ts-admin-loading">Loading...</div>
      ) : (
        <div className="ts-admin-table-container">
          <table className="ts-admin-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Date</th>
                <th>Project</th>
                <th>Task Details</th>
                <th>Attendance</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length > 0 ? (
                filteredData.map((entry) => (
                  <tr key={entry._id}>
                    <td>
                      <div className="employee-info">
                        <div>{entry.staff?.personalInfo?.firstName} {entry.staff?.personalInfo?.lastName}</div>
                        <small>{entry.staff?.employmentInfo?.position}</small>
                      </div>
                    </td>
                    <td>{new Date(entry.date).toLocaleDateString()}</td>
                    <td>{entry.project}</td>
                    <td className="task-details">{entry.taskDetails}</td>
                    <td>{entry.attendance}</td>
                    <td>{getStatusBadge(entry.approvalStatus)}</td>
                    <td className="ts-admin-actions">
                      {entry.approvalStatus === "Draft" || entry.approvalStatus === "Submitted" ? (
                        <>
                          <button
                            className="btn-approve"
                            onClick={() => handleApprove(entry._id)}
                          >
                            Approve
                          </button>
                          <button
                            className="btn-reject"
                            onClick={() => setSelectedEntry(entry._id)}
                          >
                            Reject
                          </button>
                        </>
                      ) : (
                        <button className="btn-view" onClick={() => setSelectedEntry(entry._id)}>
                          View
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="ts-admin-no-data">
                    No timesheet entries
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Rejection Modal */}
      {selectedEntry && (
        <div className="ts-admin-modal">
          <div className="ts-admin-modal-content">
            <h3>Reject Timesheet Entry</h3>
            <textarea
              placeholder="Enter rejection reason..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
            />
            <div className="ts-admin-modal-actions">
              <button
                onClick={() => handleReject(selectedEntry)}
                className="btn-confirm"
              >
                Confirm Rejection
              </button>
              <button
                onClick={() => {
                  setSelectedEntry(null);
                  setRejectionReason("");
                }}
                className="btn-cancel"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TimesheetAdminDashboard;
