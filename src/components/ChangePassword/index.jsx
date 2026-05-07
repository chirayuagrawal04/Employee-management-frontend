import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import useAuthStore from "../../store/Auth";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

// Define the validation schema using Zod
const passwordSchema = z
  .object({
    currentPassword: z.string().min(8, {
      message: "Current password is required and must be at least 8 characters",
    }),
    password: z
      .string()
      .min(8, { message: "New password must be at least 8 characters" })
      .regex(/[A-Z]/, { message: "Must contain at least one uppercase letter" })
      .regex(/[a-z]/, { message: "Must contain at least one lowercase letter" })
      .regex(/[0-9]/, { message: "Must contain at least one number" })
      .regex(/[^A-Za-z0-9]/, {
        message: "Must contain at least one special character",
      }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const ChangePassword = () => {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      password: "",
      confirmPassword: "",
    },
  });

  const handleApiErrors = (apiErrors) => {
    // Map API errors to form fields
    if (Array.isArray(apiErrors.errors)) {
      apiErrors?.errors?.forEach((error) => {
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

  const { isLoading, onChangePassword } = useAuthStore();

  const onSubmit = async (data) => {
    try {
      const response = await onChangePassword(data); // Replace with actual API call

      if (response?.success) {
        toast.success(response?.message);
        reset();
        localStorage.removeItem("token");
        navigate("/login");
      } else {
        handleApiErrors(response);
      }
    } catch (error) {
      setError("root", {
        type: "server",
        message: error,
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-start p-4 font-poppins">
      <div className="max-w-md w-full space-y-8">
        <div className="flex flex-col justify-center items-center gap-2 mt-8">
          <h2 className="text-center text-2xl font-semibold text-[#332771]">
            Change Password
          </h2>
          <p className="text-center text-gray-600">
            Enter your details below to update your password
          </p>
        </div>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-5 space-y-6 rounded-xl"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Current Password
              </label>
              <div className="mt-1">
                <input
                  type="password"
                  {...register("currentPassword")}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                  placeholder="Enter current password"
                />
                {errors.currentPassword && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.currentPassword.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                New Password
              </label>
              <div className="mt-1">
                <input
                  type="password"
                  {...register("password")}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                  placeholder="Enter new password"
                />
                {errors.password && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.password.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Confirm Password
              </label>
              <div className="mt-1">
                <input
                  type="password"
                  {...register("confirmPassword")}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                  placeholder="Confirm new password"
                />
                {errors.confirmPassword && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#332771] hover:bg-[#d93311] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#e35d42] disabled:bg-[#eb745b] disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoading ? (
                <span className="loading loading-dots loading-md" />
              ) : (
                "Submit"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChangePassword;