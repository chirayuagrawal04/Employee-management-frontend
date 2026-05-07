import { useNavigate } from "react-router-dom";
import useAuthStore from "../../store/Auth";
import useNoticeStore from "../../store/Notice";

const FeedCard = ({ notice }) => {
  const { isAdmin } = useAuthStore();
  const { deleteNoticeById } = useNoticeStore();

  const modalId = `confirm_modal_${notice._id}`;

  const navigate = useNavigate();

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const onClickView = (id) => {
    navigate(`/notice-detail/${notice._id}`);
  };

  const onClickEdit = (id) => {
    navigate(`/notice-edit/${notice._id}`);
  };

  const onClickDelete = () => {
    document.getElementById(modalId).showModal();
  };

  const onClickCancel = () => {
    document.getElementById(modalId).close();
  };

  const onClickConfirmDelete = async () => {
    try {
      const response = await deleteNoticeById(notice._id);
    } catch (error) {
      toast.error(error?.message);
    } finally {
      onClickCancel();
    }
  };

  return (
    <div
      key={notice._id}
      className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300"
    >
      <div className="p-6">
        {/* Date */}
        <div className="text-sm text-gray-500 mb-2">
          {formatDate(notice.publishDate)}{" "}
          {isAdmin && (
            <span className="ml-2 text-gray-400">{notice?.status}</span>
          )}
        </div>

        {/* Title */}
        <div className="w-full flex justify-between items-center">
          <h3 className="text-xl font-semibold text-gray-800 mb-3">
            {notice.title}
          </h3>

          <h5 className="text-sm font-medium text-gray-800 mb-3">
            <span className="text-xs font-light">By</span>{" "}
            {notice?.publishedBy?.personalInfo?.firstName}{" "}
            {notice?.publishedBy?.personalInfo?.lastName}
          </h5>
        </div>

        {/* Content Preview */}
        <div className="text-gray-600 mb-4 line-clamp-3">{notice.content}</div>

        <div className="flex justify-start items-center gap-2">
          {/* View Button */}
          <button
            onClick={onClickView}
            className="inline-flex items-center px-4 py-2 bg-[#503eb3] text-white rounded-md hover:bg-[#332771] transition-colors duration-200 text-sm font-medium cursor-pointer"
          >
            View
          </button>
          {/* Edit Button */}
          {isAdmin && (
            <button
              onClick={onClickEdit}
              className="inline-flex items-center px-4 py-2 bg-white text-[#332771] rounded-md border border-[#332771] hover:bg-gray-100 transition-colors duration-200 text-sm font-medium cursor-pointer"
            >
              Edit
            </button>
          )}

          {/* Delete Button */}
          {isAdmin && (
            <button
              onClick={onClickDelete}
              className="inline-flex items-center px-4 py-2 bg-[#FFC5C6] text-[#FF4D4F] rounded-md border border-[#FF4D4F] hover:bg-[#fcb3b5] transition-colors duration-200 text-sm font-medium cursor-pointer"
            >
              Delete
            </button>
          )}
        </div>
      </div>

      {/* Modal to take confirmation before deleting notice */}
      <dialog id={modalId} className="modal font-poppins">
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
          <h3 className="font-bold text-lg">Delete?</h3>
          <p className="py-4">Are you sure you want to delete this notice?</p>
          <div className="modal-action">
            <button
              onClick={onClickConfirmDelete}
              type="button"
              className="btn text-[#FF4D4F] bg-[#FFC5C6] hover:bg-[#fcb3b5] border border-[#FF4D4F]"
            >
              Delete
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
};

export default FeedCard;
