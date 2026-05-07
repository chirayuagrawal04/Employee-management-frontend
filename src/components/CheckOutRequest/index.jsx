import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import useCheckStore from "../../store/Check";

// Get current time in HH:MM format
const getCurrentTime = (addTime = 0) => {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes() + addTime).padStart(2, "0");
  return `${hours}:${minutes}`;
};

const CheckOutRequest = () => {
  const navigate = useNavigate();
  const { earlyCheckOutRequest } = useCheckStore();

  // Define validation schema with Zod
  const checkoutSchema = z.object({
    checkoutTime: z
      .string()
      .min(1, "Checkout time is required")
      .refine((time) => {
        // Compare with current time to ensure it's not in the past
        const currentTime = getCurrentTime();
        return time >= currentTime;
      }, "Checkout time cannot be in the past"),
    reason: z
      .string()
      .min(10, "Reason must be at least 10 characters long")
      .trim(),
  });

  // Set up react-hook-form with zod resolver
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setError,
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      checkoutTime: getCurrentTime(5),
      reason: "",
    },
  });

  const handleApiErrors = (apiErrors) => {
    // Map API errors to form fields
    if (Array.isArray(apiErrors.errors)) {
      apiErrors.errors?.forEach((error) => {
        setError(error.path, {
          type: "server",
          message: error.msg,
        });
      });
    } else {
      setError("root", {
        type: "server",
        message: apiErrors?.message,
      });
    }
  };

  const onSubmit = async (data) => {
    try {
      // Create a date object with today's date and selected time
      const today = new Date();
      const [hours, minutes] = data.checkoutTime.split(":");
      today.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0);

      // Format to ISO string for API
      const isoCheckoutTime = today.toISOString();

      const response = await earlyCheckOutRequest({
        checkoutTime: isoCheckoutTime,
        reason: data.reason,
      });

      if (response?.success) {
        reset();
        navigate("/feed");
      } else {
        handleApiErrors(response?.error);
      }
    } catch (error) {
      setError("root", {
        type: "server",
        message: "Failed to save notice",
      });
    }
  };

  return (
    <div className="min-h-full mt-auto flex items-center justify-center p-4 font-poppins">
      <div className="max-w-md w-full space-y-8">
        <h2 className="mt-8 text-center text-2xl font-semibold text-[#332771]">
          Request Early Check Out
        </h2>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-5 space-y-6 rounded-xl"
        >
          <div>
            <label
              htmlFor="checkoutTime"
              className="block text-sm font-medium text-gray-700"
            >
              Check-out Time
            </label>
            <div className="mt-1">
              <input
                type="time"
                id="checkoutTime"
                {...register("checkoutTime")}
                className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
              />
              {errors.checkoutTime && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.checkoutTime.message}
                </p>
              )}
            </div>
          </div>
          <div>
            <label
              htmlFor="reason"
              className="block text-sm font-medium text-gray-700"
            >
              Reason
            </label>
            <div className="mt-1">
              <textarea
                rows={4}
                id="reason"
                {...register("reason")}
                className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                placeholder="Enter your reason here"
              />
              {errors.reason && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.reason.message}
                </p>
              )}
              {errors.root && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.root.message}
                </p>
              )}
            </div>
          </div>
          <div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#332771] hover:bg-[#d93311] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#e35d42] disabled:bg-[#eb745b] disabled:cursor-not-allowed cursor-pointer"
            >
              {isSubmitting ? (
                <span className="loading loading-dots loading-md" />
              ) : (
                "Submit Request"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CheckOutRequest;
