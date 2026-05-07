import { Link, useNavigate, useLocation } from "react-router-dom";
import useAuthStore from "../../store/Auth";
import { useEffect, useState, useCallback, useRef } from "react";
import useCheckStore from "../../store/Check";
import CountdownTimer from "../CountdownTimer";
import Drawer from "../Drawer";
import logoSvg from "../../assets/mindefy.svg";
import logoSvg2 from "../../assets/nav-logo.svg";
import useLeaveStore from "../../store/Leave";
import useNoticeStore from "../../store/Notice";
import useProfileStore from "../../store/Profile";

const Header = () => {
  // Properly destructure from stores with selectors to ensure reactivity
  const user = useAuthStore((state) => state.user);
  const onLogout = useAuthStore((state) => state.onLogout);
  const getProfile = useAuthStore((state) => state.getProfile);
  const getRoles = useAuthStore((state) => state.getRoles);
  const onChangeLocation = useAuthStore((state) => state.onChangeLocation);
  const resetAuthStore = useAuthStore((state) => state.resetAuthStore)

  const checkInInfo = useCheckStore((state) => state.checkInInfo);
  const checkIn = useCheckStore((state) => state.checkIn);
  const checkOut = useCheckStore((state) => state.checkOut);
  const isCheckingIn = useCheckStore((state) => state.isCheckingIn);
  const currentSession = useCheckStore((state) => state.currentSession);
  const getGeoLocation = useCheckStore((state) => state.getGeoLocation);
  const resetCheckStore = useCheckStore((state) => state.resetCheckStore)

  const {resetLeaveStore} = useLeaveStore();
  const {resetNoticeStore} = useNoticeStore();
  const {resetProfileStore} = useProfileStore();

  // State for basic UI
  const [canCheckOut, setCanCheckOut] = useState(false);
  const [locationToggle, setLocationToggle] = useState(false);
  const [locationUpdating, setLocationUpdating] = useState(false);
  const [lastCheckTime, setLastCheckTime] = useState(Date.now());
  
  // State for confirmation modals
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null); // 'checkIn' or 'checkOut'
  const [confirmMessage, setConfirmMessage] = useState("");

  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Reference for modal
  const confirmDialogRef = useRef(null);

  // Set initial toggle state based on user location
  useEffect(() => {
    if (user?.location) {
      setLocationToggle(user.location === "remote");
    }
  }, [user?.location]);

  // Check if user working hours have passed since check-in
  useEffect(() => {
    if (checkInInfo?.status === "ongoing" && checkInInfo?.checkIn?.time) {
      const checkInTime = new Date(checkInInfo.checkIn.time);
      
      // Make sure workingHours is a number
      const workingHours = parseFloat(user?.workingHours) || 9; // Default to 9 if not available
      
      const hoursAfterCheckIn = new Date(
        checkInTime.getTime() + workingHours * 60 * 60 * 1000
      );

      const checkTimeRemaining = () => {
        const now = new Date();
        
        if (now.getTime() >= hoursAfterCheckIn.getTime()) {
          if (!canCheckOut) {
            setCanCheckOut(true);
          }
        } else {
          // Calculate seconds until we need to check again
          const msUntilCheckout = hoursAfterCheckIn.getTime() - now.getTime();
          const secondsUntilCheckout = Math.ceil(msUntilCheckout / 1000);
          
          if (canCheckOut) {
            setCanCheckOut(false);
          }
        }
      };

      // Check immediately
      checkTimeRemaining();

      // Set up interval to check every 15 seconds instead of every minute
      // This makes the button become enabled more quickly when time is up
      const interval = setInterval(checkTimeRemaining, 15000);

      return () => clearInterval(interval);
    } else {
      setCanCheckOut(false);
    }
  }, [checkInInfo, user?.workingHours, canCheckOut]);

  // Add a special effect for frequent checks when approaching completion time
  useEffect(() => {
    // Only run if there's an ongoing session and we're not already able to check out
    if (checkInInfo?.status === "ongoing" && !canCheckOut && checkInInfo?.checkIn?.time) {
      const checkInTime = new Date(checkInInfo.checkIn.time);
      const workingHours = parseFloat(user?.workingHours) || 9;
      const hoursAfterCheckIn = new Date(
        checkInTime.getTime() + workingHours * 60 * 60 * 1000
      );
      const now = new Date();
      
      // Calculate time remaining before checkout is allowed
      const msRemaining = hoursAfterCheckIn.getTime() - now.getTime();
      
      // If less than 5 minutes remaining, check more frequently
      if (msRemaining > 0 && msRemaining < 5 * 60 * 1000) {
        
        // Check every 5 seconds as we get closer to the end time
        const frequentInterval = setInterval(() => {
          const currentTime = new Date();
          if (currentTime.getTime() >= hoursAfterCheckIn.getTime()) {
            setCanCheckOut(true);
          }
        }, 5000);
        
        return () => clearInterval(frequentInterval);
      }
    }
  }, [checkInInfo, user?.workingHours, canCheckOut]);

  // Initialize data
  useEffect(() => {
    if (pathname !== "/") {
      currentSession();
      getProfile();
      getRoles();
      getGeoLocation();
    }
  }, [pathname]);

  const onClickLogout = async () => {
    await onLogout(navigate);
    resetAuthStore();
    resetCheckStore();
    resetLeaveStore();
    resetNoticeStore();
    resetProfileStore();
  };

  // Determine button text and disabled state
  const getButtonText = () => {
    if (isCheckingIn) return "Checking...";
    if (checkInInfo?.status === "ongoing") return "Check-out";
    return "Check-in";
  };

  const isButtonDisabled = () => {
    // If checking in/out is in progress, disable the button
    if (isCheckingIn) return true;
    
    // If there's no ongoing session, it's a check-in button - always enable it
    if (checkInInfo?.status !== "ongoing") return false;
    
    // For checkout, explicitly check if working hours are completed
    if (checkInInfo?.status === "ongoing") {
      // If canCheckOut is true, enable the button
      if (canCheckOut) return false;
      
      // Force calculation right now to ensure it's up-to-date
      const checkInTime = new Date(checkInInfo.checkIn.time);
      const workingHours = parseFloat(user?.workingHours) || 9;
      const hoursAfterCheckIn = new Date(
        checkInTime.getTime() + workingHours * 60 * 60 * 1000
      );
      const now = new Date();
      
      // If current time is past the calculated checkout time, enable the button
      if (now.getTime() >= hoursAfterCheckIn.getTime()) {
        return false;
      }
    }
    
    // Otherwise, keep it disabled
    return true;
  };

  // Handle location change with optimistic UI update
  const onChangeLocationStatus = async () => {
    if (!user?.id) return;

    // Update toggle state immediately for responsive UI
    const newLocationValue = !locationToggle;

    const newLocation = newLocationValue ? "remote" : "office";

    setLocationUpdating(true);
    try {
      const response = await onChangeLocation(user.id, newLocation);

      if (response?.success) {
        setLocationToggle(newLocationValue);
      }
    } catch (error) {
      //No Error will appear here
    } finally {
      setLocationUpdating(false);
    }
  };

  const onClickSignIn = () => {
    navigate("/login");
  };

  const onClickCheckBtn = () => {
    if (checkInInfo?.status === "ongoing") {
      // Set up check-out confirmation
      setConfirmAction("checkOut");
      setConfirmMessage("Are you sure you want to check out?");
      setShowConfirmModal(true);
    } else {
      // Set up check-in confirmation
      setConfirmAction("checkIn");
      setConfirmMessage("Are you sure you want to check in?");
      setShowConfirmModal(true);
    }
  };

  // Handle the confirmation action
  const handleConfirmAction = () => {
    if (confirmAction === "checkOut") {
      checkOut();
    } else if (confirmAction === "checkIn") {
      checkIn();
    }
    
    // Reset the modal state
    setShowConfirmModal(false);
    setConfirmAction(null);
    setConfirmMessage("");
  };
  
  // Handle cancel confirmation
  const handleCancelConfirm = () => {
    setShowConfirmModal(false);
    setConfirmAction(null);
    setConfirmMessage("");
  };

  // Function to check if working hours are completed
  const checkWorkingHoursCompleted = useCallback(() => {
    if (!checkInInfo?.status === "ongoing" || !checkInInfo?.checkIn?.time) return false;
    
    const checkInTime = new Date(checkInInfo.checkIn.time);
    const workingHours = parseFloat(user?.workingHours) || 9;
    const hoursAfterCheckIn = new Date(
      checkInTime.getTime() + workingHours * 60 * 60 * 1000
    );
    const now = new Date();
    
    return now.getTime() >= hoursAfterCheckIn.getTime();
  }, [checkInInfo, user?.workingHours]);

  // Manual refresh function for user interaction
  const refreshCheckOutStatus = useCallback(() => {
    // Don't check too frequently (at most once every 5 seconds)
    if (Date.now() - lastCheckTime < 5000) return;
    
    setLastCheckTime(Date.now());
    
    if (checkWorkingHoursCompleted()) {
      setCanCheckOut(true);
    }
  }, [lastCheckTime, checkWorkingHoursCompleted]);

  // Add event listener for escape key to close modal
  useEffect(() => {
    const handleEscKey = (event) => {
      if (event.key === 'Escape' && showConfirmModal) {
        handleCancelConfirm();
      }
    };

    window.addEventListener('keydown', handleEscKey);
    return () => {
      window.removeEventListener('keydown', handleEscKey);
    };
  }, [showConfirmModal]);

  // Handle click outside
  useEffect(() => {
    function handleOutsideClick(event) {
      if (confirmDialogRef.current && !confirmDialogRef.current.contains(event.target)) {
        handleCancelConfirm();
      }
    }

    if (showConfirmModal) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [showConfirmModal]);

  return (
    <>
      <div
        className={`navbar bg-gradient-to-r from-[#ccc4f5] via-[#FFFFFF] to-[#f0aa9c] shadow-sm pr-2 md:pr-6 font-poppins`}
      >
        {pathname !== "/" && (
          <div className="flex-none">
            <Drawer />
          </div>
        )}
        <div className="ml-2 md:ml-4 cursor-pointer hidden sm:block">
          <Link to={pathname === "/" ? "/" : "/feed"}>
            <img
              className="w-32 md:w-44"
              src={logoSvg2}
              alt="Mindefy"
            />
          </Link>
        </div>

        <div className="ml-1 cursor-pointer block sm:hidden">
          <Link to={pathname === "/" ? "/" : "/feed"}>
            <img className="w-8" src={logoSvg} alt="Mindefy" />
          </Link>
        </div>
        {/* Added empty div to make right side element to not stick with left */}
        <div className="flex-1"></div>

        {pathname === "/" && (
          <div className="flex justify-center items-center gap-1 md:gap-8">
            <button
              onClick={onClickSignIn}
              className="btn btn-xs sm:btn-sm md:btn-md text-white bg-[#332771] hover:bg-[#d93311] border-none"
            >
              Sign In
            </button>
          </div>
        )}

        {pathname !== "/" && (
          <div className="flex justify-center items-center gap-1 md:gap-8">
            {checkInInfo?.status === "ongoing" && (
              <CountdownTimer startTime={checkInInfo?.checkIn?.time} />
            )}
            <div className="relative">
              <button
                disabled={isButtonDisabled()}
                onClick={onClickCheckBtn}
                onMouseOver={refreshCheckOutStatus}
                className="btn btn-xs sm:btn-sm md:btn-md text-white bg-[#332771] hover:bg-[#d93311] border-none disabled:bg-[#c9c3eb]"
              >
                {getButtonText()}
              </button>
              
              {/* Confirmation Dialog */}
              {showConfirmModal && (
                <div 
                  ref={confirmDialogRef}
                  className="absolute top-full right-0 mt-2 z-50 w-64"
                >
                  <div className="bg-white rounded-lg shadow-lg p-4 border border-gray-200">
                    <h3 className="text-md font-bold text-gray-900 mb-2">Confirm Action</h3>
                    <p className="text-sm text-gray-700 mb-4">{confirmMessage}</p>
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={handleCancelConfirm}
                        className="px-3 py-1 text-sm bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
                      >
                        Cancel
                      </button>
                      <button 
                        onClick={handleConfirmAction}
                        className="px-3 py-1 text-sm bg-[#332771] text-white rounded-lg hover:bg-[#d93311]"
                      >
                        Confirm
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="dropdown dropdown-end">
              <div
                tabIndex={0}
                role="button"
                className="avatar avatar-placeholder"
              >
                <div className="bg-[#332771] w-8 md:w-10 rounded-full cursor-pointer">
                  <span className="text-sm md:text-lg font-semibold text-white">
                    {user?.personalInfo?.firstName?.[0] || ""}
                    {user?.personalInfo?.lastName?.[0] || ""}
                  </span>
                </div>
              </div>
              <ul
                tabIndex={0}
                className="menu menu-sm dropdown-content bg-base-100 rounded-box z-1 mt-3 w-52 p-2 shadow"
              >
                <li className="group hover:bg-transparent focus:bg-transparent active:bg-transparent">
                  <div className="flex justify-start items-center gap-2">
                    <span
                      className={`transition-all ${
                        locationToggle ? "font-normal" : "font-bold"
                      }`}
                    >
                      office
                    </span>
                    <input
                      type="checkbox"
                      className="toggle text-[#332771] border-[#D84426]"
                      checked={locationToggle}
                      onChange={onChangeLocationStatus}
                    />
                    <span
                      className={`transition-all ${
                        locationToggle ? "font-bold" : "font-normal"
                      }`}
                    >
                      remote
                    </span>
                    {locationUpdating && (
                      <span className="loading loading-spinner loading-xs"></span>
                    )}
                  </div>
                </li>
                {/* <li>
                  <Link to={"/profile"}>Profile</Link>
                </li>
                <li>
                  <a>Settings</a>
                </li> */}
                <li>
                  <a onClick={() => onClickLogout()}>Logout</a>
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Header;
