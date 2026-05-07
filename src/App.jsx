import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { lazy, Suspense } from "react";
import { Toaster } from "react-hot-toast";

// Import essential components directly (used immediately)
import Body from "./components/Body";
import Hero from "./components/Hero";
import Login from "./components/Login";
import Error404 from "./components/Error404";

// Loading component for Suspense fallback
const Loading = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="loading loading-dots loading-xl text-[#332771]"></div>
  </div>
);

// Lazy load other components (loaded only when needed)
const Feed = lazy(() => import("./components/Feed"));
const Profile = lazy(() => import("./components/Profile"));
const Register = lazy(() => import("./components/Register"));
const Notice = lazy(() => import("./components/Notice"));
const CheckOutRequest = lazy(() => import("./components/CheckOutRequest"));
const RequestLeave = lazy(() => import("./components/RequestLeave"));
const Leave = lazy(() => import("./components/Leave/Leave"));
const ChangePassword = lazy(() => import("./components/ChangePassword"));
const Holidays = lazy(() => import("./components/Holidays"));
const DeleteHolidays = lazy(() => import("./components/DeleteHolidays"));
const NoticeDetail = lazy(() => import("./components/NoticeDetail"));
const NoticeEdit = lazy(() => import("./components/EditNotice"));
const CompanyPolicy = lazy(() => import("./components/CompanyPolicy"));
const HolidaysUpload = lazy(() => import("./components/HolidaysUpload"));
const EmployeeList = lazy(() => import("./components/EmployeeList"));
const EditEmployeeDetails = lazy(() =>
  import("./components/EditEmployeeDetails")
);
const CheckOutRequestList = lazy(() =>
  import("./components/CheckOutRequestList")
);
const ForgotCheckOutRequest = lazy(() => 
  import("./components/ForgotCheckOutRequest")
);
const MyForgotCheckOutRequests = lazy(() => 
  import("./components/MyForgotCheckOutRequests")
);
const ForgotCheckOutRequestList = lazy(() => 
  import("./components/ForgotCheckOutRequestList")
);
const AttendanceList = lazy(() => import("./components/attendanceList"));
const MonthlyLeaves = lazy(() => import("./components/MonthlyLeaves"));
const MonthlyAttendance = lazy(() => import("./components/MonthlyAttendance"));
const AvailableStaff = lazy(() => import("./components/availableStaff"));
const Timesheet = lazy(() => import("./components/Timesheet"));
const TimesheetAdminDashboard = lazy(() => import("./components/TimesheetAdminDashboard"));

function App() {
  const appRouter = createBrowserRouter([
    {
      path: "/",
      errorElement: <Error404 />,
      element: <Body />,
      children: [
        {
          path: "",
          element: <Hero />,
        },
        {
          path: "feed",
          element: (
            <Suspense fallback={<Loading />}>
              <Feed />
            </Suspense>
          ),
        },
        {
          path: "profile",
          element: (
            <Suspense fallback={<Loading />}>
              <Profile />
            </Suspense>
          ),
        },
        {
          path: "request-leave",
          element: (
            <Suspense fallback={<Loading />}>
              <RequestLeave />
            </Suspense>
          ),
        },
        {
          path: "leave",
          element: (
            <Suspense fallback={<Loading />}>
              <Leave />
            </Suspense>
          ),
        },
        {
          path: "create-notice",
          element: (
            <Suspense fallback={<Loading />}>
              <Notice />
            </Suspense>
          ),
        },
        {
          path: "request-early-check-out",
          element: (
            <Suspense fallback={<Loading />}>
              <CheckOutRequest />
            </Suspense>
          ),
        },
        {
          path: "early-check-out-list",
          element: (
            <Suspense fallback={<Loading />}>
              <CheckOutRequestList />
            </Suspense>
          ),
        },
        {
          path: "request-forgot-check-out",
          element: (
            <Suspense fallback={<Loading />}>
              <ForgotCheckOutRequest />
            </Suspense>
          ),
        },
        {
          path: "my-forgot-check-out-requests",
          element: (
            <Suspense fallback={<Loading />}>
              <MyForgotCheckOutRequests />
            </Suspense>
          ),
        },
        {
          path: "forgot-check-out-list",
          element: (
            <Suspense fallback={<Loading />}>
              <ForgotCheckOutRequestList />
            </Suspense>
          ),
        },
        {
          path: "change-password",
          element: (
            <Suspense fallback={<Loading />}>
              <ChangePassword />
            </Suspense>
          ),
        },
        {
          path: "holidays",
          element: (
            <Suspense fallback={<Loading />}>
              <Holidays />
            </Suspense>
          ),
        },
        {
          path: "delete-holidays",
          element: (
            <Suspense fallback={<Loading />}>
              <DeleteHolidays />
            </Suspense>
          ),
        },
        {
          path: "register",
          element: (
            <Suspense fallback={<Loading />}>
              <Register />
            </Suspense>
          ),
        },
        {
          path: "notice-detail/:id",
          element: (
            <Suspense fallback={<Loading />}>
              <NoticeDetail />
            </Suspense>
          ),
        },
        {
          path: "notice-edit/:id",
          element: (
            <Suspense fallback={<Loading />}>
              <NoticeEdit />
            </Suspense>
          ),
        },
        {
          path: "policy",
          element: (
            <Suspense fallback={<Loading />}>
              <CompanyPolicy />
            </Suspense>
          ),
        },
        {
          path: "holidays-upload",
          element: (
            <Suspense fallback={<Loading />}>
              <HolidaysUpload />
            </Suspense>
          ),
        },
        {
          path: "employee-list",
          element: (
            <Suspense fallback={<Loading />}>
              <EmployeeList />
            </Suspense>
          ),
        },
        {
          path: "edit-employee-details/:id",
          element: (
            <Suspense fallback={<Loading />}>
              <EditEmployeeDetails />
            </Suspense>
          ),
        },
        {
          path: "attendance-list",
          element: (
            <Suspense fallback={<Loading />}>
              <AttendanceList />
            </Suspense>
          ),
        },
        {
          path: "monthly-leaves",
          element: (
            <Suspense fallback={<Loading />}>
              <MonthlyLeaves />
            </Suspense>
          ),
        },
        {
          path: "monthly-attendance",
          element: (
            <Suspense fallback={<Loading />}>
              <MonthlyAttendance />
            </Suspense>
          ),
        },
        {
          path: "available-staff",
          element: (
            <Suspense fallback={<Loading />}>
              <AvailableStaff />
            </Suspense>
          ),
        },
        {
          path: "timesheet",
          element: (
            <Suspense fallback={<Loading />}>
              <Timesheet />
            </Suspense>
          ),
        },
        {
          path: "timesheet-admin",
          element: (
            <Suspense fallback={<Loading />}>
              <TimesheetAdminDashboard />
            </Suspense>
          ),
        },
      ],
    },
    {
      path: "login",
      element: <Login />,
    },
  ]);

  return (
    <>
      <RouterProvider router={appRouter} /> <Toaster position="top-center" />
    </>
  );
}

export default App;
