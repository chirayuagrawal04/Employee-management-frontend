import React, { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import useLeaveStore from "../../store/Leave";
import { SlidersHorizontal } from "lucide-react";
import { X } from "lucide-react";
import toast from "react-hot-toast";

// Define the form schema with Zod
const leaveSchema = z.object({
  fromDate: z
    .date()
    .optional()
    .default(() => new Date()),
  toDate: z
    .date()
    .optional()
    .default(() => {
      const date = new Date();
      date.setMonth(date.getMonth() + 1);
      return date;
    }),
  isApproved: z.boolean().default(false),
  status: z.enum(["pending", "approved", "rejected"]).default("pending"),
});

const Leave = () => {
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const {
    getLeaves,
    pagination,
    getFilteredLeaves,
    currentPageLeaves,
    setFilterValues,
    getPreviousPage,
    getNextPage,
    updateLeaveStatus,
  } = useLeaveStore();

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
    getValues,
  } = useForm({
    resolver: zodResolver(leaveSchema),
    defaultValues: {
      fromDate: new Date(),
      toDate: (() => {
        const date = new Date();
        date.setMonth(date.getMonth() + 1);
        return date;
      })(),
      isApproved: false,
      status: "pending",
    },
  });

  const onClickFilter = () => {
    setIsFilterVisible((prev) => !prev);
  };

  const getInitialData = async () => {
    const { fromDate, toDate, status } = getValues();
    const apiQuery = {
      fromDate: new Date(fromDate).toISOString().split("T")[0],
      toDate: new Date(toDate).toISOString().split("T")[0],
      status: status,
    };
    await getLeaves(apiQuery);
  };

  useEffect(() => {
    getInitialData();
  }, []);

  const onSubmit = async (data) => {
    const { fromDate, toDate, status } = data;

    const query = {
      fromDate: new Date(fromDate).toISOString().split("T")[0],
      toDate: new Date(toDate).toISOString().split("T")[0],
      status: status,
    };

    setFilterValues(query.fromDate, query.toDate, query.status);

    await getFilteredLeaves(query);
  };

  // Handle clear button
  const onReset = async (e) => {
    e.preventDefault(); // Prevent default form reset behavior
    const fromDate = new Date();
    const toDate = new Date();
    toDate.setMonth(toDate.getMonth() + 1);

    const query = {
      fromDate: new Date(fromDate).toISOString().split("T")[0],
      toDate: new Date(toDate).toISOString().split("T")[0],
      status: "pending",
    };
    setValue("fromDate", fromDate);
    setValue("toDate", toDate);
    setValue("status", "pending");

    setFilterValues(query.fromDate, query.toDate, query.status);

    await getFilteredLeaves(query);
  };

  const onClickApprove = (leave) => {
    setSelectedLeave(leave);
    document.getElementById("approve_modal").showModal();
  };

  const onClickCancel = () => {
    setSelectedLeave(null);
    document.getElementById("approve_modal").close();
    document.getElementById("reject_modal").close();
  };

  const onClickConfirmApprove = async () => {
    try {
      await updateLeaveStatus(selectedLeave._id, { status: "approved" });
      onClickCancel();
    } catch (error) {
      toast.error(error?.message);
      onClickCancel();
    }
  };

  const onClickReject = (leave) => {
    setSelectedLeave(leave);
    document.getElementById("reject_modal").showModal();
  };

  const onClickConfirmReject = async () => {
    try {
      await updateLeaveStatus(selectedLeave._id, { status: "rejected" });
      onClickCancel();
    } catch (error) {
      toast.error(error?.message);
      onClickCancel();
    }
  };

  // Check if leave date is in the past
  const isLeaveDateInPast = (leaveDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to start of day for accurate comparison
    const leaveEndDate = new Date(leaveDate);
    return leaveEndDate < today;
  };

  return (
    <div className="min-h-full mt-auto flex flex-col items-center justify-center p-4 font-poppins">
      <div className="max-w-3xl w-full space-y-8 p-2">
        <div className="space-y-2 flex justify-between items-center">
          <h2 className="text-center text-base md:text-2xl font-semibold text-[#332771]">
            Leave Requests
          </h2>
          <button
            type="button"
            onClick={onClickFilter}
            className="px-2 py-2 rounded-lg bg-[#c4ecb3] flex justify-center items-center text-[#2A8000] hover:bg-[#d2edc5] cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 md:w-6 md:h-6" />
          </button>
        </div>
        <div
          className={`overflow-hidden p-2 transition-all duration-300 ease-in-out ${
            isFilterVisible ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mb-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label
                  htmlFor="fromDate"
                  className="block text-sm font-medium text-gray-700"
                >
                  From Date
                </label>
                <Controller
                  control={control}
                  name="fromDate"
                  render={({ field }) => (
                    <DatePicker
                      id="fromDate"
                      selected={field.value}
                      onChange={(date) => field.onChange(date)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholderText="Select start date"
                    />
                  )}
                />
                {errors.fromDate && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.fromDate.message}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="toDate"
                  className="block text-sm font-medium text-gray-700"
                >
                  To Date
                </label>
                <Controller
                  control={control}
                  name="toDate"
                  render={({ field }) => (
                    <DatePicker
                      id="toDate"
                      selected={field.value}
                      onChange={(date) => field.onChange(date)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholderText="Select end date"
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="flex items-center">
                  <Controller
                    control={control}
                    name="status"
                    render={({ field }) => (
                      <div className="flex flex-col space-y-2">
                        <p className="block text-sm font-medium text-gray-700">
                          Status
                        </p>
                        <select
                          {...field}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value="pending">Pending</option>
                          <option value="approved">Approved</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </div>
                    )}
                  />
                </div>
                {errors.status && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.status.message}
                  </p>
                )}
              </div>

              <div className="self-end">
                <button
                  type="submit"
                  className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-[#332771] hover:bg-[#251c54] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 cursor-pointer"
                >
                  Apply Filters
                </button>

                <button
                  type="button"
                  onClick={onReset}
                  className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-[#332771] hover:bg-[#251c54] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ml-2.5 cursor-pointer"
                >
                  clear
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {currentPageLeaves.length === 0 ? (
        <div className="text-black flex flex-col justify-center items-center gap-4 mt-14 shadow-sm p-4 rounded-lg">
          <div className="bg-gray-400 px-4 py-4 rounded-full">
            <X className="w-8 h-8 text-white" />
          </div>
          <p>No {getValues().status} leave to show</p>
        </div>
      ) : (
        <>
          <div className="mt-2 max-w-3xl w-full">
            {currentPageLeaves?.map((leave, index) => {
              // Check if leave date is in the past
              const isPastLeave = isLeaveDateInPast(leave.date);
              return (
                <div key={leave._id || index} className="card max-w-3xl w-full bg-base-100 card-md shadow-sm mb-2">
                  <div className="card-body">
                    <div className="flex justify-between items-center gap-8">
                      <h2 className="card-title">
                        {leave?.staff?.personalInfo?.firstName}{" "}
                        {leave?.staff?.personalInfo?.lastName}
                      </h2>
                      <div className="flex flex-col items-end gap-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-500">Leave Date:</span>
                          <span className="text-sm font-semibold text-[#332771]">
                            {new Date(leave?.date).toDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-500">Requested On:</span>
                          <span className="text-sm font-semibold text-gray-600">
                            {new Date(leave?.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <p>{leave.reason}</p>
                    {isPastLeave && (
                      <p className="text-orange-500 font-medium text-sm">
                        This leave date is in the past
                      </p>
                    )}
                    <div className="justify-end card-actions">
                      {leave.status === "pending" && (
                        <button
                          onClick={() => onClickApprove(leave)}
                          className="btn btn-primary"
                          disabled={isPastLeave}
                        >
                          Approve
                        </button>
                      )}
                      <button 
                        onClick={() => onClickReject(leave)} 
                        className="btn btn-primary"
                        disabled={isPastLeave}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="join">
            <button
              className="join-item btn"
              disabled={pagination?.page === 1}
              onClick={getPreviousPage}
            >
              «
            </button>
            <button className="join-item btn">
              Page {pagination?.page ?? 1}
            </button>
            <button
              className="join-item btn"
              disabled={pagination?.page >= pagination?.pages}
              onClick={getNextPage}
            >
              »
            </button>
          </div>
        </>
      )}

      {/* Modal to take confirmation before approving leave */}
      <dialog id="approve_modal" className="modal font-poppins">
        <div className="modal-box">
          <form method="dialog">
            {/* if there is a button in form, it will close the modal */}
            <button
              onClick={onClickCancel}
              className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2 border-none"
            >
              ✕
            </button>
          </form>
          <h3 className="font-bold text-lg">Approve?</h3>
          <p className="py-4">Are you sure you want to approve this leave?</p>
          <div className="modal-action">
            <button
              onClick={onClickConfirmApprove}
              type="button"
              className="btn text-white bg-[#332771]"
            >
              Approve
            </button>
          </div>
        </div>
      </dialog>

      {/* Modal to take confirmation before rejecting leave */}
      <dialog id="reject_modal" className="modal font-poppins">
        <div className="modal-box">
          <form method="dialog">
            {/* if there is a button in form, it will close the modal */}
            <button
              onClick={onClickCancel}
              className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2 border-none"
            >
              ✕
            </button>
          </form>
          <h3 className="font-bold text-lg">Reject?</h3>
          <p className="py-4">Are you sure you want to reject this leave?</p>
          <div className="modal-action">
            <button
              onClick={onClickConfirmReject}
              type="button"
              className="btn text-white bg-[#332771]"
            >
              Reject
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
};

export default Leave;