import { useEffect } from "react";
import useNoticeStore from "../../store/Notice";
import { Megaphone } from "lucide-react";
import FeedCard from "./FeedCard";

const Feed = () => {
  const { getNotice, noticeList } = useNoticeStore();
  const {isAdmin} = useNoticeStore();

  useEffect(() => {
    getNotice();
  }, []);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (noticeList.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-8 text-center w-full mt-28 md:mt-52">
        <div className="bg-gray-100 rounded-full p-3 mb-4">
          <Megaphone className="w-12 h-12 text-gray-400" />
        </div>

        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          No Notice to show
        </h3>

        <p className="text-sm text-gray-500 max-w-sm">
          Any Notice will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="space-y-6">
        {noticeList.map((notice, index) => (
          <FeedCard notice={notice} />
        ))}
      </div>
    </div>
  );
};

export default Feed;