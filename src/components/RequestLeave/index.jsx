import { useForm, Controller } from "react-hook-form";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import useLeaveStore from "../../store/Leave";
import { useEffect } from "react";

// Define Zod validation schema
const leaveFormSchema = z.object({
  fromDate: z.date({
    required_error: "From date is required",
    invalid_type_error: "From date must be a valid date",
  }),
  toDate: z.date({
    required_error: "To date is required",
    invalid_type_error: "To date must be a valid date",
  }),
  reason: z
    .string()
    .min(10, "Reason must be at least 10 characters long")
    .max(500, "Reason cannot exceed 500 characters")
    .nonempty("Please provide a reason for your leave"),
}).refine((data) => data.fromDate <= data.toDate, {
  message: "From date cannot be after to date",
  path: ["fromDate"], // Attach the error to the fromDate field
});

// const leaveFormSchema = z.object({
// });

const RequestLeave = () => {

  const { requestLeave, isLoading, getUnapprovedLeave } = useLeaveStore();

  const {
    control,
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(leaveFormSchema),
    defaultValues: {
      fromDate: new Date(),
      toDate: new Date(),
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
      const response = await requestLeave(data);

      if (!response.success) {
        handleApiErrors(response?.error);
      } else {
        // Reset form after successful submission
        reset({
          fromDate: new Date(),
          toDate: new Date(),
          reason: "",
        });
      }
    } catch (error) {
        setError("root", {
            type: "server",
            message: error?.message,
          });
    }
  };

  useEffect(() => {
    // getUnapprovedLeave();
  },[])

  return (
    <div className="min-h-full mt-auto flex items-center justify-center p-4 font-poppins">
      <div className="max-w-3xl w-full space-y-8">
        <div className="space-y-4">
          <h2 className="mt-8 text-center text-2xl font-semibold text-[#332771]">
            Request Leave
          </h2>
          <p className="text-center text-gray-600">
            Please fill in the details below to submit your leave request
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                From Date
              </label>
              <Controller
                control={control}
                name="fromDate"
                render={({ field }) => (
                  <DatePicker
                    selected={field.value}
                    onChange={(date) => field.onChange(date)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                )}
              />
              {errors.fromDate && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.fromDate.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                To Date
              </label>
              <Controller
                control={control}
                name="toDate"
                render={({ field }) => (
                  <DatePicker
                    selected={field.value}
                    onChange={(date) => field.onChange(date)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                )}
              />
              {errors.toDate && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.toDate.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Reason for Leave
            </label>
            <textarea
              rows={4}
              {...register("reason")}
              className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
              placeholder="Please describe your reason for requesting leave..."
            />
            {errors.reason && (
              <p className="mt-1 text-sm text-red-600">
                {errors.reason.message}
              </p>
            )}
          </div>

          {errors.root && (
            <p className="mt-1 text-sm text-red-600">{errors.root.message}</p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#332771] hover:bg-[#d93311] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#e35d42] disabled:bg-[#eb745b] disabled:cursor-not-allowed cursor-pointer"
          >
            {isSubmitting ? "Submitting..." : "Submit Leave Request"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RequestLeave;