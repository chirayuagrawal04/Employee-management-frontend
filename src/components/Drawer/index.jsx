import { NavLink } from "react-router-dom";
import useAuthStore from "../../store/Auth";

const Drawer = () => {
  const { isAdmin, user } = useAuthStore();

  const handleMenuClick = () => {
    // Find the checkbox input and set it to unchecked
    const drawerToggle = document.getElementById("my-drawer");
    if (drawerToggle) {
      drawerToggle.checked = false;
    }
  };

  // Define menu items based on user role
  const adminMenuItems = [
    { to: "/register", label: "Register Employee" },
    { to: "/create-notice", label: "Create Notice" },
    { to: "/employee-list", label: "Employee List" },
    { to: "/holidays-upload", label: "Upload Holidays" },
    { to: "/delete-holidays", label: "Delete Holidays" },
    { to: "/monthly-leaves", label: "Monthly Leaves" },
    { to: "/attendance-list", label: "Attendance List" },
    { to: "/forgot-check-out-list", label: "Checkout Correction Requests List" },
    { to: "/timesheet-admin", label: "Timesheet Admin" },
  ];

  const commonMenuItems = [
    { to: "/timesheet", label: "Timesheet" },
    { to: "/monthly-attendance", label: "Attendance Calendar" },
    { to: "/available-staff", label: "Available Staff" },
    { to: "/request-early-check-out", label: "Request Early Check-out" },
    { to: "/early-check-out-list", label: "Early Check-out List" },
    { to: "/request-forgot-check-out", label: "Checkout Correction Request" },
    { to: "/my-forgot-check-out-requests", label: "My Correction Requests" },
    { to: "/request-leave", label: "Request Leave" },
    { to: "/leave", label: "Leaves List" },
    { to: "/change-password", label: "Change Password" },
    { to: "/holidays", label: "Holidays" },
    { to: "/policy", label: "Company Policy" },
  ];

  //menu item component
  const MenuItem = ({ to, label }) => (
    <li onClick={handleMenuClick} className="shadow-sm mb-1 rounded-sm">
      <NavLink
        to={to}
        className={({ isActive }) =>
          isActive ? "bg-[#332771] text-white" : ""
        }
      >
        {label}
      </NavLink>
    </li>
  );

  return (
    <div className="drawer font-poppins">
      <input id="my-drawer" type="checkbox" className="drawer-toggle" />
      <div className="drawer-content">
        <label
          htmlFor="my-drawer"
          className="btn btn-square btn-ghost drawer-button"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            className="inline-block h-3 w-3 md:h-5 md:w-5 stroke-current"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M4 6h16M4 12h16M4 18h16"
            ></path>
          </svg>
        </label>
      </div>
      <div className="drawer-side z-50">
        <label
          htmlFor="my-drawer"
          aria-label="close sidebar"
          className="drawer-overlay"
        ></label>
        <ul className="menu bg-base-200 text-base-content min-h-full w-80 p-4 bg-gradient-to-b from-[#ccc4f5] via-[#FFFFFF] to-[#f0aa9c]">
          {/* User profile section */}
          <div className="mb-2 flex flex-col justify-start items-start gap-1 py-1.5 px-3 bg-[#332771] rounded-md">
            <p className="text-sm md:text-lg font-semibold text-white">
              {user?.personalInfo?.firstName} {user?.personalInfo?.lastName}
            </p>
            <p className="text-sm md:text-lg font-normal text-white">
              {user?.employmentInfo?.position}
            </p>
          </div>

          {/* Admin-only menu items */}
          {isAdmin && (
            <>
              <li className="menu-title">
                <span>Admin Controls</span>
              </li>
              {adminMenuItems.map((item, index) => (
                <MenuItem
                  key={`admin-${index}`}
                  to={item.to}
                  label={item.label}
                />
              ))}
            </>
          )}

          {/* Common menu items for all users */}
          {isAdmin && (
            <li className="menu-title mt-2">
              <span>Staff Actions</span>
            </li>
          )}
          {commonMenuItems.map((item, index) => (
            <MenuItem key={`common-${index}`} to={item.to} label={item.label} />
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Drawer;
