import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useFieldArray } from "react-hook-form";
import deleteIcon from "../../assets/deleteIcon.svg";
import useAuthStore from "../../store/Auth";
import { useEffect, useRef, useState } from "react";
import { DEPARTMENT } from "../../constants";
import { useNavigate, useParams } from "react-router-dom";
import useProfileStore from "../../store/Profile";

// Debounce function
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// Define the Zod schema (without password)
const employeeSchema = z.object({
  employeeId: z
    .string()
    .regex(
      /^MTPL\d{4}$/,
      "Employee ID must be in format MTPL followed by 4 digits"
    ),
  personalInfo: z.object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    email: z.string().email("Invalid email address"),
    phone: z.string().regex(/^\d{10}$/, "Phone number must be 10 digits"),
    dateOfBirth: z.string().min(1, "Date of birth is required"),
    gender: z.enum(["male", "female"], {
      required_error: "Please select a gender",
    }),
    address: z.object({
      street: z.string().min(1, "Street address is required"),
      city: z.string().min(1, "City is required"),
      state: z.string().min(1, "State is required"),
      country: z.string().min(1, "Country is required"),
      zipCode: z.string().min(1, "Zip code is required"),
    }),
  }),
  employmentInfo: z.object({
    department: z.string().min(1, "Department is required"),
    position: z.string().min(1, "Position is required"),
    reportsTo: z.string().optional(),
    joiningDate: z.string().min(1, "Joining date is required"),
    employmentStatus: z.literal("active").default("active"),
    roles: z.string().min(1, "Role is required"),
  }),
  documents: z
    .array(
      z.object({
        type: z.string().optional(),
        documentUrl: z.string().optional(),
      })
    )
    .default([]),
  emergencyContacts: z
    .array(
      z.object({
        name: z.string().min(1, "Emergency contact name is required"),
        relationship: z.string().min(1, "Relationship is required"),
        phone: z.string().regex(/^\d{10}$/, "Phone number must be 10 digits"),
      })
    )
    .default([]),
  // isActive: z.boolean().default(true),
  location: z.enum(["office", "remote"], {
    errorMap: (issue, ctx) => {
      return {
        message: "Please select a valid location: Office or Remote",
      };
    },
  }),
  workingHours: z.coerce.number().min(1, "Working hours must be at least 1").default(9),
});

const EditEmployeeDetails = ({ data }) => {
  const { id } = useParams();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    setValue,
    reset,
  } = useForm({
    resolver: zodResolver(employeeSchema),
    defaultValues: {
      documents: [{}],
      emergencyContacts: [{}],
      employmentInfo: {
        employmentStatus: "active",
        roles: "",
      },
      isActive: true,
      workingHours: 9,
      location: "office",
    },
  });

  // UseFieldArray for Documents
  const {
    fields: documentFields,
    append: addDocument,
    remove: removeDocument,
  } = useFieldArray({
    control,
    name: "documents",
  });

  // UseFieldArray for Emergency Contacts
  const {
    fields: contactFields,
    append: addContact,
    remove: removeContact,
  } = useFieldArray({
    control,
    name: "emergencyContacts",
  });

  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 500); // 500ms delay
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const {
    isLoading,
    preRoles,
    searchProfileList,
    searchProfile,
    clearSearchResults
  } = useAuthStore();

  const { viewProfile, onUpdateProfile } = useProfileStore();

  // Populate form with employee data on component mount
  useEffect(() => {
    getProfileDetails();
  }, [id]);

  const getProfileDetails = async () => {
    try {
      const response = await viewProfile(id);
      if (!response.success) {
        handleApiErrors(response?.error);
      } else {
        // Refresh employee data after successful update
        populateEmployeeFormData(response?.data);
      }
    } catch (error) {
      setError("root", {
        type: "profileError",
        message: "Failed to get profile details. Please try again.",
      });
    }
  };

  const populateEmployeeFormData = (data) => {
    if (!data) return;

    // Format dates for form inputs
    const formattedDOB = data.personalInfo?.dateOfBirth
      ? new Date(data.personalInfo.dateOfBirth).toISOString().split("T")[0]
      : "";

    const formattedJoiningDate = data.employmentInfo?.joiningDate
      ? new Date(data.employmentInfo.joiningDate).toISOString().split("T")[0]
      : "";

    // Set form values
    reset({
      employeeId: data.employeeId || "",
      personalInfo: {
        firstName: data.personalInfo?.firstName || "",
        lastName: data.personalInfo?.lastName || "",
        email: data.personalInfo?.email || "",
        phone: data.personalInfo?.phone || "",
        dateOfBirth: formattedDOB,
        gender: data.personalInfo?.gender || "",
        address: {
          street: data.personalInfo?.address?.street || "",
          city: data.personalInfo?.address?.city || "",
          state: data.personalInfo?.address?.state || "",
          country: data.personalInfo?.address?.country || "",
          zipCode: data.personalInfo?.address?.zipCode || "",
        },
      },
      employmentInfo: {
        department: data.employmentInfo?.department || "",
        position: data.employmentInfo?.position || "",
        joiningDate: formattedJoiningDate,
        roles: data.employmentInfo?.roles?._id || "",
        employmentStatus: data.employmentInfo?.employmentStatus || "active",
      },
      location: data.location || "office",
      workingHours: data.workingHours || 9,
      isActive: data.isActive !== undefined ? data.isActive : true,
    });

    // Handle documents array
    if (data.documents && data.documents.length > 0) {
      // Remove default empty document
      removeDocument(0);
      // Add each document from data
      data.documents.forEach((doc) => {
        addDocument(doc);
      });
    }

    // Handle emergency contacts array
    if (data.emergencyContacts && data.emergencyContacts.length > 0) {
      // Remove default empty contact
      removeContact(0);
      // Add each contact from data
      data.emergencyContacts.forEach((contact) => {
        addContact(contact);
      });
    }

    // Set report to field
    if (data.employmentInfo?.reportsTo) {
      const manager = data.employmentInfo.reportsTo;
      const managerDisplay = manager.employeeId
        ? `${manager.employeeId}: ${manager.personalInfo?.firstName} ${manager.personalInfo?.lastName}-${manager.employmentInfo?.position}`
        : "";
      setSearchTerm(managerDisplay);
      setValue("employmentInfo.reportsTo", manager._id);
    }
  };

  const handleClearResults = () => {
    if (typeof clearSearchResults === "function") {
      clearSearchResults();
    }
    setShowDropdown(false);
  };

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
      // Transform dates to ISO strings
      const formattedData = {
        ...data,
        personalInfo: {
          ...data.personalInfo,
          dateOfBirth: new Date(data.personalInfo.dateOfBirth).toISOString(),
        },
        employmentInfo: {
          ...data.employmentInfo,
          joiningDate: new Date(data.employmentInfo.joiningDate).toISOString(),
        },
        workingHours: data.workingHours,
        // Only include documents if they exist and have valid data
        documents:
          data?.documents?.length > 0 && data.documents[0]?.documentUrl
            ? data.documents.map((doc) => ({
                ...doc,
              }))
            : [],
      };

      const response = await onUpdateProfile(id, formattedData);

      if (!response.success) {
        handleApiErrors(response?.error);
      } else {
        //go back to employee list page
        navigate(-1);
      }
    } catch (error) {
      setError("root", {
        type: "submitError",
        message: "Failed to update profile. Please try again.",
      });
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        handleClearResults();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownRef]);

  // Effect to trigger search API call when debounced term changes
  useEffect(() => {
    if (debouncedSearchTerm) {
      let apiQuery = `search=${debouncedSearchTerm}`;
      searchProfile(apiQuery);
      setShowDropdown(true);
    } else {
      handleClearResults();
    }
  }, [debouncedSearchTerm]);

  const handleInputChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSelectSuggestion = (suggestion) => {
    // Update form with selected employee
    const fullName = `${suggestion?.employeeId}: ${suggestion?.personalInfo?.firstName} ${suggestion?.personalInfo?.lastName}-${suggestion?.employmentInfo?.position}`;

    // You might want to store the ID separately for submission
    setValue("employmentInfo.reportsTo", suggestion?._id);

    // Clear search results
    setSearchTerm(fullName);
    handleClearResults();
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 font-poppins">
      <div className="max-w-3xl w-full space-y-8">
        <h2 className="mt-8 text-center text-2xl font-semibold text-[#332771]">
          Edit Employee Profile
        </h2>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Employee ID
              </label>
              <div className="mt-1">
                <input
                  {...register("employeeId")}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                  placeholder="MTPL0000"
                  readOnly // Make employee ID read-only as it shouldn't change
                />
                {errors.employeeId && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.employeeId?.message}
                  </p>
                )}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <label className="flex justify-start items-center text-xl md:text-2xl font-bold text-gray-700">
              Employee Personal Info
            </label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                First Name
              </label>
              <div className="mt-1">
                <input
                  {...register("personalInfo.firstName")}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                />
                {errors.personalInfo?.firstName && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.personalInfo?.firstName?.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Last Name
              </label>
              <div className="mt-1">
                <input
                  {...register("personalInfo.lastName")}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                />
                {errors.personalInfo?.lastName && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.personalInfo.lastName.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <div className="mt-1">
                <input
                  {...register("personalInfo.email")}
                  type="email"
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                />
                {errors.personalInfo?.email && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.personalInfo?.email?.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Phone
              </label>
              <div className="mt-1">
                <input
                  {...register("personalInfo.phone")}
                  type="tel"
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                />
                {errors.personalInfo?.phone && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.personalInfo?.phone?.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Date of Birth
              </label>
              <div className="mt-1">
                <input
                  {...register("personalInfo.dateOfBirth")}
                  type="date"
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                />
                {errors.personalInfo?.dateOfBirth && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.personalInfo?.dateOfBirth?.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Gender
              </label>
              <div className="mt-1">
                <select
                  {...register("personalInfo.gender")}
                  className="select appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                >
                  <option disabled value={""}>
                    Select Gender
                  </option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
                {errors.personalInfo?.gender && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.personalInfo?.gender?.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Employment Status
              </label>
              <div className="mt-1">
                <select
                  {...register("isActive")}
                  className="select appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                >
                  <option disabled value={""}>
                    Select Employment Status
                  </option>
                  <option value={true}>Active</option>
                  <option value={false}>Not Active</option>
                </select>
                {errors.isActive && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.isActive?.message}
                  </p>
                )}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <label className="flex justify-start items-center text-xl md:text-2xl font-bold text-gray-700">
              Employee Address
            </label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Street Address
              </label>
              <div className="mt-1">
                <input
                  {...register("personalInfo.address.street")}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                />
                {errors.personalInfo?.address?.street && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.personalInfo?.address?.street?.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                City
              </label>
              <div className="mt-1">
                <input
                  {...register("personalInfo.address.city")}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                />
                {errors.personalInfo?.address?.city && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.personalInfo?.address?.city?.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                State
              </label>
              <div className="mt-1">
                <input
                  {...register("personalInfo.address.state")}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                />
                {errors.personalInfo?.address?.state && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.personalInfo.address.state.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Country
              </label>
              <div className="mt-1">
                <input
                  {...register("personalInfo.address.country")}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                />
                {errors.personalInfo?.address?.country && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.personalInfo?.address?.country?.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Zip Code
              </label>
              <div className="mt-1">
                <input
                  {...register("personalInfo.address.zipCode")}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                />
                {errors.personalInfo?.address?.zipCode && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.personalInfo?.address?.zipCode?.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <label className="flex justify-start items-center text-xl md:text-2xl font-bold text-gray-700">
              Employment Info
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Department
              </label>
              <div className="mt-1">
                <select
                  {...register("employmentInfo.department")}
                  className="select appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                >
                  <option disabled value={""}>
                    Select Department
                  </option>
                  {DEPARTMENT?.map((data, index) => (
                    <option key={`departmentOp_${index}`} value={data}>
                      {data}
                    </option>
                  ))}
                </select>
                {errors.employmentInfo?.department && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.employmentInfo?.department?.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Position
              </label>
              <div className="mt-1">
                <input
                  {...register("employmentInfo.position")}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                />
                {errors.employmentInfo?.position && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.employmentInfo.position.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Joining Date
              </label>
              <div className="mt-1">
                <input
                  {...register("employmentInfo.joiningDate")}
                  type="date"
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                />
                {errors.employmentInfo?.joiningDate && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.employmentInfo?.joiningDate?.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Role
              </label>
              <div className="mt-1">
                <select
                  {...register("employmentInfo.roles")}
                  className="select appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                >
                  <option disabled value={""}>
                    Select Role
                  </option>
                  {preRoles?.map((data, index) => (
                    <option key={`roleOp_${index}`} value={`${data._id}`}>
                      {data.name}
                    </option>
                  ))}
                </select>
                {errors.employmentInfo?.roles && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.employmentInfo?.roles?.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Report To
              </label>
              <div className="mt-1 relative">
                <input
                  {...register("employmentInfo.reportTo")}
                  value={searchTerm}
                  onChange={handleInputChange}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                  placeholder="Search by name"
                />
                {errors?.employmentInfo?.reportTo && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors?.employmentInfo?.reportTo?.message}
                  </p>
                )}
                {showDropdown && searchProfileList?.length > 0 && (
                  <div
                    ref={dropdownRef}
                    className="absolute z-10 w-full bg-white mt-1 border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto"
                  >
                    <ul className="py-1">
                      {searchProfileList.map((suggestion, index) => (
                        <li
                          key={index}
                          onClick={() => handleSelectSuggestion(suggestion)}
                          className="px-3 py-2 cursor-pointer hover:bg-gray-100 text-sm"
                        >
                          {suggestion?.employeeId}:{" "}
                          {suggestion?.personalInfo?.firstName}{" "}
                          {suggestion?.personalInfo?.lastName} -{" "}
                          {suggestion?.employmentInfo?.position}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Location
              </label>
              <div className="mt-1">
                <select
                  {...register("location")}
                  className="select appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                >
                  <option disabled value={""}>
                    Select Location
                  </option>
                  <option value={"office"}>Office</option>
                  <option value={"remote"}>Remote</option>
                </select>
                {errors?.location && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.location?.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Working Hours
              </label>
              <div className="mt-1">
                <input
                  type="number"
                  min="1"
                  step="0.5"
                  {...register("workingHours")}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                />
                {errors?.workingHours && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors?.workingHours?.message}
                  </p>
                )}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <label className="flex justify-start items-center text-2xl font-bold text-gray-700">
              Documents
            </label>

            <div className="flex justify-end items-center">
              <button
                type="button"
                onClick={() =>
                  addDocument({ type: "", expiryDate: "", documentUrl: "" })
                }
                className="h-10 pl-4 pr-4 rounded-lg bg-[#F2FFEC] flex justify-center items-center text-[#2A8000] hover:bg-[#d2edc5] cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>

          {documentFields.map((field, index) => (
            <>
              {index > 0 && <div className="divider text-[#FFFFFF]">And</div>}
              <div className="grid grid-cols-1 md:grid-cols-[43%_43%_9%] gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Document Type
                  </label>
                  <div className="mt-1">
                    <input
                      {...register(`documents.${index}.type`)}
                      className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                    />
                    {errors.documents?.[index]?.type && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.documents?.[index]?.type?.message}
                      </p>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Document URL
                  </label>
                  <div className="mt-1">
                    <input
                      {...register(`documents.${index}.documentUrl`)}
                      className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                    />
                    {errors.documents?.[index]?.documentUrl && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.documents?.[index]?.documentUrl.message}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex justify-end items-end">
                  <button
                    type="button"
                    onClick={() => removeDocument(index)}
                    className="w-10 h-10 rounded-lg bg-[#FFC5C6] flex justify-center items-center hover:bg-[#fcb3b5] cursor-pointer"
                  >
                    <img src={deleteIcon} className="w-6 h-6" />
                  </button>
                </div>
              </div>
            </>
          ))}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <label className="flex justify-start items-center text-2xl font-bold text-gray-700">
              Emergency Contacts
            </label>
            <div className="flex justify-end items-center">
              <button
                type="button"
                onClick={() =>
                  addContact({ name: "", relationship: "", phone: "" })
                }
                className="h-10 pl-4 pr-4 rounded-lg bg-[#F2FFEC] flex justify-center items-center text-[#2A8000] hover:bg-[#d2edc5] cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>
          {contactFields.map((field, index) => (
            <>
              {index > 0 && <div className="divider text-[#FFFFFF]">And</div>}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Name
                  </label>
                  <div className="mt-1">
                    <input
                      {...register(`emergencyContacts.${index}.name`)}
                      className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                    />
                    {errors.emergencyContacts?.[index]?.name && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.emergencyContacts?.[index]?.name?.message}
                      </p>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Relationship
                  </label>
                  <div className="mt-1">
                    <input
                      {...register(`emergencyContacts.${index}.relationship`)}
                      className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                    />
                    {errors.emergencyContacts?.[index]?.relationship && (
                      <p className="mt-1 text-sm text-red-600">
                        {
                          errors.emergencyContacts?.[index]?.relationship
                            ?.message
                        }
                      </p>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Phone
                  </label>
                  <div className="mt-1">
                    <input
                      {...register(`emergencyContacts.${index}.phone`)}
                      type="tel"
                      className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                    />
                    {errors.emergencyContacts?.[index]?.phone && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.emergencyContacts?.[index]?.phone?.message}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex justify-end items-end">
                  <button
                    type="button"
                    onClick={() => removeContact(index)}
                    className="w-10 h-10 rounded-lg bg-[#FFC5C6] flex justify-center items-center hover:bg-[#fcb3b5] cursor-pointer"
                  >
                    <img src={deleteIcon} className="w-6 h-6" />
                  </button>
                </div>
              </div>
            </>
          ))}

          {errors.root && (
            <p className="mt-1 text-sm text-red-600">{errors.root.message}</p>
          )}

          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="w-1/3 flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="max-w-lg w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#332771] hover:bg-[#d93311] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#e35d42] disabled:bg-[#eb745b] disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoading ? (
                <span className="loading loading-dots loading-md" />
              ) : (
                "Update"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditEmployeeDetails;
