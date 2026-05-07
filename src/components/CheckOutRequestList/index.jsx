import { useEffect, useState } from "react";
import useCheckStore from "../../store/Check";
import { X } from "lucide-react";

const CheckOutRequestList = () => {
  const [selectedLeave, setSelectedLeave] = useState(null);

  const {
    earlyCheckOutPendingRequest,
    earlyCheckOutPendingList,
    isFetchingEarlyCheckOutPendingList,
    earlyCheckOutPendingResponse
  } = useCheckStore();

  useEffect(() => {
    earlyCheckOutPendingRequest();
  }, []);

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
      await earlyCheckOutPendingResponse(selectedLeave._id, { status: "approved" });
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
      await earlyCheckOutPendingResponse(selectedLeave._id, { status: "rejected" });
      onClickCancel();
    } catch (error) {
      toast.error(error?.message);
      onClickCancel();
    }
  };

  //heading component
  const Heading = () => (
    <div className="max-w-3xl w-full space-y-8 p-2">
      <h2 className="text-center text-base md:text-2xl font-semibold text-[#332771] mt-8">
        Early Check Out Request List
      </h2>
    </div>
  );

  // Loading state
  if (isFetchingEarlyCheckOutPendingList) {
    return (
      <div className="min-h-full mt-auto flex flex-col items-center justify-center p-4 font-poppins">
        <Heading />
        <div className="flex items-center justify-center h-40">
          <span className="loading loading-dots loading-md" />
        </div>
      </div>
    );
  }

  // Empty state
  if (earlyCheckOutPendingList?.length === 0) {
    return (
      <div className="min-h-full mt-auto flex flex-col items-center justify-center p-4 font-poppins">
        <Heading />
        <div className="text-black flex flex-col justify-center items-center gap-4 mt-14 shadow-sm p-4 rounded-lg">
          <div className="bg-gray-400 px-4 py-4 rounded-full">
            <X className="w-8 h-8 text-white" />
          </div>
          <p>No Early Checkout request to show</p>
        </div>
      </div>
    );
  }

  // Main render with data
  return (
    <div className="min-h-full mt-auto flex flex-col items-center justify-center p-4 font-poppins">
      <Heading />
      <div className="mt-8 max-w-3xl w-full">
        {earlyCheckOutPendingList?.map((leave, index) => (
          <div
            key={leave._id || index}
            className="card max-w-3xl w-full bg-base-100 card-md shadow-sm mb-2"
          >
            <div className="card-body">
              <div className="flex justify-between items-center gap-8">
                <h2 className="card-title">
                  {leave?.staff?.personalInfo?.firstName}{" "}
                  {leave?.staff?.personalInfo?.lastName}
                </h2>
                <p>
                  {new Date(leave?.requestedCheckoutTime).toLocaleTimeString()}
                  <span className="text-xs ml-3 text-gray-500">
                    {new Date(leave?.requestedCheckoutTime).toDateString()}
                  </span>
                </p>
              </div>
              <p>{leave.reason}</p>
              {/* {isPastLeave && (
                <p className="text-orange-500 font-medium text-sm">
                  This leave date is in the past
                </p>
              )} */}
              <div className="justify-end card-actions">
                {leave.status === "pending" && (
                  <button
                    onClick={() => onClickApprove(leave)}
                    className="btn btn-primary"
                    // disabled={isPastLeave}
                  >
                    Approve
                  </button>
                )}
                <button
                  onClick={() => onClickReject(leave)}
                  className="btn btn-primary"
                  //   disabled={isPastLeave}
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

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
          <p className="py-4">Are you sure you want to approve this early check-out request?</p>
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
          <p className="py-4">Are you sure you want to reject this early check-out request?</p>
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

export default CheckOutRequestList;