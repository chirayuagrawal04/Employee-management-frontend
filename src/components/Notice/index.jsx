import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import useAuthStore from "../../store/Auth";
import useNoticeStore from "../../store/Notice";
import deleteIcon from "../../assets/deleteIcon.svg";
import { useNavigate } from "react-router-dom";

const policyUpdateSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Content is required"),
  category: z.enum(["GENERAL", "IMPORTANT", "URGENT"], {
    errorMap: (issue, ctx) => {
      return {
        message:
          "Please select a valid category: General, Important, or Urgent",
      };
    },
  }),
  attachments: z
    .array(
      z.object({
        fileName: z.string().min(1, "File name is required"),
        fileUrl: z.string().url("Invalid URL format"),
        fileType: z.string().min(1, "File type is required"),
      })
    )
    .optional()
    .default([]),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  visibleTo: z.string().min(24, "Invalid visible To value"),
  publishDate: z.date({
    required_error: "Publish date is required",
  }),
  expiryDate: z
    .date({
      required_error: "Expiry date is required",
    })
    .refine((date) => date > new Date(), {
      message: "Expiry date must be in the future",
    }),
  isPinned: z.boolean().default(false),
});

// const policyUpdateSchema = z.object({});

const Notice = () => {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    watch,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(policyUpdateSchema),
    defaultValues: {
      title: "",
      content: "",
      category: "GENERAL",
      attachments: [],
      status: "DRAFT",
      visibleTo: "",
      publishDate: new Date(),
      expiryDate: new Date(new Date().setMonth(new Date().getMonth() + 1)),
      isPinned: false,
    },
  });

  const navigate = useNavigate();

  const { preRoles } = useAuthStore();
  const { saveNotice } = useNoticeStore();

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
      const response = await saveNotice(data);
      if (!response.success) {
        handleApiErrors(response?.error);
      } else {
        reset();
        navigate(-1);
      }
    } catch (error) {
      setError("root", {
        type: "server",
        message: "Failed to save notice",
      });
    }
  };

  // Watch current attachment values to handle adding/removing
  const attachments = watch("attachments");

  const addAttachment = () => {
    setValue("attachments", [
      ...attachments,
      { fileName: "", fileUrl: "", fileType: "" },
    ]);
  };

  const removeAttachment = (index) => {
    const newAttachments = [...attachments];
    newAttachments.splice(index, 1);
    setValue("attachments", newAttachments);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 font-poppins">
      <div className="max-w-3xl w-full space-y-8">
        <h2 className="mt-8 text-center text-2xl font-semibold text-[#332771]">
          Create New Notice
        </h2>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Title
            </label>
            <input
              type="text"
              className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
              {...register("title")}
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-600">
                {errors.title.message}
              </p>
            )}
          </div>

          {/* Content */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Content
            </label>
            <textarea
              rows="4"
              className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
              {...register("content")}
            />
            {errors.content && (
              <p className="mt-1 text-sm text-red-600">
                {errors.content.message}
              </p>
            )}
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Category
            </label>
            <select
              className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
              {...register("category")}
            >
              <option value="GENERAL">General</option>
              <option value="IMPORTANT">Important</option>
              <option value="URGENT">Urgent</option>
            </select>
            {errors.category && (
              <p className="mt-1 text-sm text-red-600">
                {errors.category.message}
              </p>
            )}
          </div>

          {/* Status */}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">
              Status
            </label>
            <select
              className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
              {...register("status")}
            >
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
              <option value="ARCHIVED">Archived</option>
            </select>
            {errors.status && (
              <p className="mt-1 text-sm text-red-600">
                {errors.status.message}
              </p>
            )}
          </div>
          {/* visible To */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Visible To
            </label>
            <div className="mt-1">
              <select
                {...register("visibleTo")}
                className="select appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
              >
                <option disabled value={""}>
                  Select Visibility
                </option>
                {preRoles?.map((data, index) => (
                  <option key={`roleOp_${index}`} value={`${data._id}`}>
                    {data.name}
                  </option>
                ))}
              </select>
              {errors.visibleTo && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.visibleTo.message}
                </p>
              )}
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">
                Publish Date
              </label>
              <DatePicker
                selected={watch("publishDate")}
                onChange={(date) => setValue("publishDate", date)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
              {errors.publishDate && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.publishDate.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">
                Expiry Date
              </label>
              <DatePicker
                selected={watch("expiryDate")}
                onChange={(date) => setValue("expiryDate", date)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
              {errors.expiryDate && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.expiryDate.message}
                </p>
              )}
            </div>
          </div>

          {/* Is Pinned */}
          <div className="flex items-center">
            <input
              type="checkbox"
              id="isPinned"
              className="h-6 w-6 text-[#332771] border-gray-300 rounded-lg cursor-pointer"
              {...register("isPinned")}
            />
            <label
              htmlFor="isPinned"
              className="block text-sm font-medium text-gray-700 ml-2 cursor-pointer"
            >
              Pin this Notice
            </label>
          </div>

          {/* Attachments */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="block text-sm font-medium text-gray-700">
                Attachments
              </label>
              {/* <button
                type="button"
                onClick={addAttachment}
                className="px-3 py-1 text-sm text-black bg-[#f0aa9c] rounded hover:bg-[#d93311] hover:text-white"
              >
                Add Attachment
              </button> */}
              <button
                type="button"
                onClick={addAttachment}
                className="px-3 py-1 rounded-lg bg-[#F2FFEC] flex justify-center items-center text-[#2A8000] hover:bg-[#d2edc5] cursor-pointer"
              >
                Add Attachment
              </button>
            </div>

            {attachments.map((_, index) => (
              <div
                key={index}
                className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 border border-gray-200 rounded-md"
              >
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    File Name
                  </label>
                  <input
                    {...register(`attachments.${index}.fileName`)}
                    className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                  />
                  {errors.attachments?.[index]?.fileName && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.attachments[index].fileName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    File URL
                  </label>
                  <input
                    {...register(`attachments.${index}.fileUrl`)}
                    className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                  />
                  {errors.attachments?.[index]?.fileUrl && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.attachments[index].fileUrl.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-col">
                  <label className="block text-sm font-medium text-gray-700">
                    File Type
                  </label>
                  <div className="flex">
                    <input
                      {...register(`attachments.${index}.fileType`)}
                      className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                    />
                    <button
                      type="button"
                      onClick={() => removeAttachment(index)}
                      className="ml-2 px-2 rounded-lg bg-[#FFC5C6] flex justify-center items-center hover:bg-[#fcb3b5] cursor-pointer"
                    >
                      <img src={deleteIcon} className="w-6 h-6" />
                    </button>
                  </div>
                  {errors.attachments?.[index]?.fileType && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.attachments[index].fileType.message}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
          {errors.root && (
            <p className="mt-1 text-sm text-red-600">{errors.root.message}</p>
          )}
          {/* Submit Button */}
          <div>
            <button
              type="submit"
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#332771] hover:bg-[#d93311] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#e35d42] disabled:bg-[#eb745b] disabled:cursor-not-allowed cursor-pointer"
            >
              Save Notice
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Notice;