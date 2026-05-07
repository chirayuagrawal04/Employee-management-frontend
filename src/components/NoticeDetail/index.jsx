import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import useNoticeStore from "../../store/Notice";
import useAuthStore from "../../store/Auth";
import { FileText, File, Image } from "lucide-react";

const NoticeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getNoticeById, notice } = useNoticeStore();
  const { isAdmin } = useAuthStore();

  useEffect(() => {
    if (id) {
      getNoticeById(id);
    }
  }, [id, getNoticeById]);

  if (!notice) {
    return <div className="container p-8">No Notice to Display</div>;
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getFileIcon = (fileType) => {
    if (fileType?.includes("pdf")) {
      return <FileText className="w-5 h-5" />;
    } else if (
      fileType?.includes("jpg") ||
      fileType?.includes("jpeg") ||
      fileType?.includes("png") ||
      fileType?.includes("webp")
    ) {
      return <Image className="w-5 h-5" />;
    } else {
      return <File className="w-5 h-5" />;
    }
  };

  return (
    <div className="container flex flex-col justify-start items-start font-poppins px-12 gap-8 py-8">
      <div className="w-full flex justify-between items-center">
        <div className="flex justify-center items-center">
          <h2 className="text-center text-2xl font-semibold text-[#332771]">
            {notice?.category === "IMPORTANT" && (
              <div className="text-left">
                <kbd className="kbd kbd-sm bg-yellow-400 text-black">Important</kbd>
              </div>
            )}
            {notice?.title}
          </h2>
          <h5 className="text-sm font-medium text-gray-800 ml-2 self-end">
            <span className="text-xs font-light">By</span>{" "}
            {notice?.publishedBy?.personalInfo?.firstName}{" "}
            {notice?.publishedBy?.personalInfo?.lastName}
          </h5>
        </div>
        <kbd className="ml-2 mt-5 font-poppins">
          {formatDate(notice?.publishDate)}
        </kbd>
      </div>

      <p className="text-left mt-4 max-w-3xl">{notice?.content}</p>

      {notice?.attachments?.length > 0 && (
        <div className="flex flex-col gap-3 mt-4">
          <h3 className="text-lg font-medium text-[#332771]">Attachments</h3>
          {notice.attachments.map((data, index) => (
            <div
              key={`${notice?._id}_${index}`}
              className="flex items-center gap-3"
            >
              {getFileIcon(data.fileType)}
              <a
                href={data.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link link-primary hover:underline"
              >
                {data.fileName}
              </a>
            </div>
          ))}
        </div>
      )}

      <div className="flex justify-start items-center gap-3 mt-4">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center px-4 py-2 bg-[#503eb3] text-white rounded-md hover:bg-[#332771] transition-colors duration-200 text-sm font-medium cursor-pointer"
        >
          Back
        </button>
        {isAdmin && (
          <button className="inline-flex items-center px-4 py-2 bg-white text-[#332771] rounded-md border border-[#332771] hover:bg-gray-100 transition-colors duration-200 text-sm font-medium cursor-pointer">
            Edit
          </button>
        )}
      </div>
    </div>
  );
};

export default NoticeDetail;
