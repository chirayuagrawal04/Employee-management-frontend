import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import useCheckStore from "../../store/Check";
import { useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

// Get current time in HH:MM format
const getCurrentTime = () => {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
};

const ForgotCheckOutRequest = () => {
  const navigate = useNavigate();
  const { forgotCheckOutRequest } = useCheckStore();
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Define validation schema with Zod
  const checkoutSchema = z.object({
    checkoutTime: z
      .string()
      .min(1, "Checkout time is required"),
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
      checkoutTime: getCurrentTime(),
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
      // Create a date object with selected date and time
      const checkoutDate = new Date(selectedDate);
      const [hours, minutes] = data.checkoutTime.split(":");
      checkoutDate.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0);

      // Format to ISO string for API
      const isoCheckoutTime = checkoutDate.toISOString();

      const response = await forgotCheckOutRequest({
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
        message: "Failed to save request",
      });
    }
  };

  return (
    <div className="min-h-full mt-auto flex items-center justify-center p-4 font-poppins">
      <div className="max-w-md w-full space-y-8">
        <h2 className="mt-8 text-center text-2xl font-semibold text-[#332771]">
          Checkout Correction Request
        </h2>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-5 space-y-6 rounded-xl"
        >
          <div>
            <label
              htmlFor="date"
              className="block text-sm font-medium text-gray-700"
            >
              Date
            </label>
            <div className="mt-1">
              <DatePicker
                selected={selectedDate}
                onChange={(date) => setSelectedDate(date)}
                className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                maxDate={new Date()}
              />
            </div>
          </div>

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

export default ForgotCheckOutRequest; 