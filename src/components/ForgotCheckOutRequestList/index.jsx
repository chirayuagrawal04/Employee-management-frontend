import { useEffect, useState } from "react";
import useCheckStore from "../../store/Check";
import { X } from "lucide-react";
import toast from "react-hot-toast";

const ForgotCheckOutRequestList = () => {
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [responseMessage, setResponseMessage] = useState("");

  const {
    forgotCheckOutPendingRequests,
    forgotCheckOutPendingList: rawPendingList,
    isFetchingForgotCheckOutPendingList,
    forgotCheckOutRespond,
  } = useCheckStore();

  // Ensure we always have an array to work with
  const forgotCheckOutPendingList = Array.isArray(rawPendingList)
    ? rawPendingList
    : [];

  useEffect(() => {
    forgotCheckOutPendingRequests();
  }, []);

  const onClickApprove = (request) => {
    setSelectedRequest(request);
    setResponseMessage("");
    document.getElementById("approve_modal").showModal();
  };

  const onClickCancel = () => {
    setSelectedRequest(null);
    setResponseMessage("");
    
    // Safely close modals by checking if they exist first
    const approveModal = document.getElementById("approve_modal");
    const rejectModal = document.getElementById("reject_modal");
    
    if (approveModal) approveModal.close();
    if (rejectModal) rejectModal.close();
  };

  const onClickConfirmApprove = async () => {
    try {
      await forgotCheckOutRespond(selectedRequest._id, {
        status: "approved",
        responseMessage: responseMessage,
      });
      onClickCancel();
    } catch (error) {
      toast.error(error?.message);
      onClickCancel();
    }
  };

  const onClickReject = (request) => {
    setSelectedRequest(request);
    setResponseMessage("");
    document.getElementById("reject_modal").showModal();
  };

  const onClickConfirmReject = async () => {
    if (!responseMessage.trim()) {
      toast.error("Please provide a reason for rejection");
      return;
    }

    try {
      await forgotCheckOutRespond(selectedRequest._id, {
        status: "rejected",
        responseMessage: responseMessage,
      });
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
        Checkout Correction Requests List
      </h2>
    </div>
  );

  // Loading state
  if (isFetchingForgotCheckOutPendingList) {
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
  if (forgotCheckOutPendingList.length === 0) {
    return (
      <div className="min-h-full mt-auto flex flex-col items-center justify-center p-4 font-poppins">
        <Heading />
        <div className="text-black flex flex-col justify-center items-center gap-4 mt-14 shadow-sm p-4 rounded-lg">
          <div className="bg-gray-400 px-4 py-4 rounded-full">
            <X className="w-8 h-8 text-white" />
          </div>
          <p>No forgot checkout requests to show</p>
        </div>
      </div>
    );
  }

  // Main render with data
  return (
    <div className="min-h-full mt-auto flex flex-col items-center justify-center p-4 font-poppins">
      <Heading />
      <div className="mt-8 max-w-3xl w-full">
        {forgotCheckOutPendingList.map((request, index) => (
          <div
            key={request._id || index}
            className="card max-w-3xl w-full bg-base-100 card-md shadow-sm mb-2"
          >
            <div className="card-body">
              <div className="flex justify-between items-center gap-8">
                <h2 className="card-title">
                  {request?.staff?.personalInfo?.firstName}{" "}
                  {request?.staff?.personalInfo?.lastName}
                </h2>
                <div>
                  <p>
                    {new Date(
                      request?.requestedCheckoutTime
                    ).toLocaleTimeString()}
                  </p>
                  <span className="text-xs text-gray-500">
                    {new Date(
                      request?.requestedCheckoutTime
                    ).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <p>{request.reason}</p>
              <div className="justify-end card-actions">
                {request.status === "pending" && (
                  <button
                    onClick={() => onClickApprove(request)}
                    className="btn btn-primary"
                  >
                    Approve
                  </button>
                )}
                <button
                  onClick={() => onClickReject(request)}
                  className="btn btn-primary"
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal to take confirmation before approving request */}
      <dialog id="approve_modal" className="modal font-poppins">
        <div className="modal-box">
          <form method="dialog">
            <button
              onClick={onClickCancel}
              className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2 border-none"
            >
              ✕
            </button>
          </form>
          <h3 className="font-bold text-lg">Approve Request</h3>
          <p className="py-4">
            Are you sure you want to approve this forgot check-out request?
          </p>

          <div className="mb-4">
            <label
              htmlFor="response"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Response Message (Optional)
            </label>
            <textarea
              id="response"
              rows="3"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
              placeholder="Add an optional message"
              value={responseMessage}
              onChange={(e) => setResponseMessage(e.target.value)}
            ></textarea>
          </div>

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

      {/* Modal to take confirmation before rejecting request */}
      <dialog id="reject_modal" className="modal font-poppins">
        <div className="modal-box">
          <form method="dialog">
            <button
              onClick={onClickCancel}
              className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2 border-none"
            >
              ✕
            </button>
          </form>
          <h3 className="font-bold text-lg">Reject Request</h3>
          <p className="py-4">
            Are you sure you want to reject this forgot check-out request?
          </p>

          <div className="mb-4">
            <label
              htmlFor="rejectReason"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Reason for Rejection <span className="text-red-500">*</span>
            </label>
            <textarea
              id="rejectReason"
              rows="3"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
              placeholder="Please provide a reason for rejection"
              value={responseMessage}
              onChange={(e) => setResponseMessage(e.target.value)}
              required
            ></textarea>
          </div>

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

export default ForgotCheckOutRequestList;
