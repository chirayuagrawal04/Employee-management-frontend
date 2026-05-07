import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import logoSvg2 from "../../assets/nav-logo.svg";
import backgroundImage from "../../assets/background.png";
import useAuthStore from "../../store/Auth";
import { useNavigate } from "react-router-dom";

// Define the validation schema using Zod
const loginSchema = z.object({
  email: z
    .string()
    .min(1, { message: "Email is required" })
    .email({ message: "Invalid email address" }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters" })
    .regex(/[A-Z]/, {
      message: "Password must contain at least one uppercase letter",
    })
    .regex(/[a-z]/, {
      message: "Password must contain at least one lowercase letter",
    })
    .regex(/[0-9]/, { message: "Password must contain at least one number" })
    .regex(/[^A-Za-z0-9]/, {
      message: "Password must contain at least one special character",
    }),
});

const Login = () => {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const { isLoading, onLogin } = useAuthStore();

  const navigate = useNavigate();

  const onSubmit = async (data) => {
    try {
      const response = await onLogin(data);
      
      if (response?.success) {
        navigate("/feed");
        reset();
      } else {
        setError("root", {
          type: "server",
          message: response?.error || "Login failed",
        });
      }
    } catch (error) {
      setError("root", {
        type: "server",
        message: error?.message || "Login failed",
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 font-poppins">
      <div className="max-w-md w-full space-y-8">
        <div className="flex flex-col justify-start items-center">
          <img
            className="w-64"
            src={
              logoSvg2
            }
            alt="logo"
          />
          <h2 className="mt-8 text-center text-2xl font-semibold text-[#332771]">
            Sign in to your account
          </h2>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-5 space-y-6 rounded-xl"
        >
          <div className="space-y-4">
            {/* Email Field */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700"
              >
                Email address
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  type="email"
                  {...register("email")}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                  placeholder="Enter your email"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.email.message}
                  </p>
                )}
              </div>
              {errors.server && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.server.message}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700"
              >
                Password
              </label>
              <div className="mt-1 relative">
                <input
                  id="password"
                  type="password"
                  {...register("password")}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                  placeholder="Enter your password"
                />
                {errors.root && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.root.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#332771] hover:bg-[#d93311] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#e35d42] disabled:bg-[#eb745b] disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="loading loading-dots loading-md" />
              ) : (
                "Sign in"
              )}
            </button>
          </div>
        </form>
      </div>
      <div className="absolute inset-0 -z-10">
        <img className="w-full h-full object-fill" src={backgroundImage} />
      </div>
    </div>
  );
};

export default Login;
