import { useEffect, useState } from "react";
import useCheckStore from "../../store/Check";
import { X } from "lucide-react";

const MyForgotCheckOutRequests = () => {
  const {
    forgotCheckOutMyRequests,
    forgotCheckOutMyRequestsList: rawResponse,
    isFetchingForgotCheckOutMyRequests,
  } = useCheckStore();
  
  // Ensure we always have an array to work with, handling the new nested structure
  const forgotCheckOutMyRequestsList = rawResponse?.data?.requests 
    ? rawResponse.data.requests 
    : Array.isArray(rawResponse) 
      ? rawResponse 
      : [];
  
  // Store meta data if available
  const requestsMeta = rawResponse?.data?.meta || null;

  useEffect(() => {
    forgotCheckOutMyRequests();
  }, []);

  // Component for displaying request status with appropriate styling
  const RequestStatus = ({ status }) => {
    let statusClass = "";
    
    switch (status) {
      case "approved":
        statusClass = "bg-green-100 text-green-800";
        break;
      case "rejected":
        statusClass = "bg-red-100 text-red-800";
        break;
      default:
        statusClass = "bg-yellow-100 text-yellow-800";
    }
    
    return (
      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusClass}`}>
        {status}
      </span>
    );
  };

  //heading component
  const Heading = () => (
    <div className="max-w-3xl w-full space-y-8 p-2">
      <h2 className="text-center text-base md:text-2xl font-semibold text-[#332771] mt-8">
        My Correction Requests
      </h2>
      {requestsMeta && (
        <div className="flex justify-center gap-4 text-sm mt-2">
          <span className="bg-gray-100 px-3 py-1 rounded-full">
            Approved This Month: {requestsMeta.approvedRequestsThisMonth}
          </span>
          <span className="bg-gray-100 px-3 py-1 rounded-full">
            Allowed Requests: {requestsMeta.allowedRequests}
          </span>
          <span className="bg-gray-100 px-3 py-1 rounded-full">
            Remaining: {requestsMeta.remainingRequests}
          </span>
        </div>
      )}
    </div>
  );

  // Loading state
  if (isFetchingForgotCheckOutMyRequests) {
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
  if (forgotCheckOutMyRequestsList.length === 0) {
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
        {forgotCheckOutMyRequestsList.map((request, index) => (
          <div
            key={request._id || index}
            className="card max-w-3xl w-full bg-base-100 card-md shadow-sm mb-4"
          >
            <div className="card-body">
              <div className="flex justify-between items-center gap-8">
                <h2 className="card-title text-sm sm:text-base">
                  Forgot Checkout Request
                </h2>
                <RequestStatus status={request.status} />
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between items-start sm:items-center gap-2 text-xs sm:text-sm text-gray-500">
                <div>
                  <span className="font-medium">Date: </span>
                  {new Date(request.requestedCheckoutTime).toLocaleDateString()}
                </div>
                <div>
                  <span className="font-medium">Time: </span>
                  {new Date(request.requestedCheckoutTime).toLocaleTimeString()}
                </div>
                {request.actualWorkingHours && (
                  <div>
                    <span className="font-medium">Hours: </span>
                    {request.actualWorkingHours.toFixed(2)}
                  </div>
                )}
              </div>
              <div className="mt-2">
                <div className="font-medium text-sm">Reason:</div>
                <p className="text-sm text-gray-700">{request.reason}</p>
              </div>
              {request.responseMessage && (
                <div className="mt-2">
                  <div className="font-medium text-sm">Manager Response:</div>
                  <p className="text-sm text-gray-700">{request.responseMessage}</p>
                </div>
              )}
              {request.approver && (
                <div className="mt-2 text-xs text-gray-500">
                  <span className="font-medium">Handled by: </span>
                  {request.approver.personalInfo.firstName} {request.approver.personalInfo.lastName}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyForgotCheckOutRequests; 