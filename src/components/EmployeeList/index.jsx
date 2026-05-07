import { useEffect, useRef, useState } from "react";
import useProfileStore from "../../store/Profile";
import { X } from "lucide-react";
import { SlidersHorizontal } from "lucide-react";
import { useNavigate } from "react-router-dom";

const EmployeeList = () => {
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const searchRef = useRef(null);

  const navigate = useNavigate();

  const {
    profileList,
    getProfileList,
    pagination,
    nextPage,
    previousPage,
    setSearchTerm,
    clearSearch,
  } = useProfileStore();

  useEffect(() => {
    getProfileList(1, 10);
  }, []);

  const onClickFilter = () => {
    setIsFilterVisible((prev) => !prev);
  };

  // Handle submit button
  const onSubmit = (e) => {
    e.preventDefault(); // Prevent default form reset behavior
    let searchValue = searchRef?.current?.value;
    setSearchTerm(searchValue);
  };

  // Handle clear button
  const onReset = (e) => {
    e.preventDefault(); // Prevent default form reset behavior
    if (searchRef.current) {
      searchRef.current.value = ""; // Clear the input field
    }
    clearSearch(); // Reset search in the store
  };

  const onClickEdit = (id) => {
    navigate(`/edit-employee-details/${id}`)
  }

  return (
    <div className="min-h-full mt-auto flex flex-col items-center justify-center p-4 font-poppins">
      <div className="max-w-3xl w-full space-y-8">
        <div className="space-y-2 flex justify-between items-center">
          <h2 className="text-center text-base md:text-2xl font-semibold text-[#332771]">
            Employee List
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
          className={`overflow-hidden transition-all duration-300 ease-in-out ${
            isFilterVisible ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <form onSubmit={onSubmit} className="space-y-6 mb-2">
            <div className="grid py-2 grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <input
                  id="search"
                  ref={searchRef}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#332771] focus:border-[#332771]"
                  placeholder="Search employee"
                />
              </div>

              <div className="flex justify-center items-center">
                <button
                  type="submit"
                  className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-[#332771] hover:bg-[#251c54] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 cursor-pointer"
                >
                  Search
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

      {profileList?.length === 0 ? (
        <div className="text-black flex flex-col justify-center items-center gap-4 mt-14 shadow-sm p-4 rounded-lg">
          <div className="bg-gray-400 px-4 py-4 rounded-full">
            <X className="w-8 h-8 text-white" />
          </div>
          <p>No Employees to show</p>
        </div>
      ) : (
        <>
          <div className="mt-2 max-w-3xl w-full">
            {profileList?.map((data, index) => (
              <div className="card max-w-3xl w-full bg-base-100 card-md shadow-sm mb-2">
                <div className="card-body flex-row justify-between items-center">
                  <div className="flex justify-between items-center gap-3">
                    <h2 className="card-title">
                      {data?.personalInfo?.firstName} {data?.personalInfo?.lastName}
                    </h2>
                    <p className="text-md">{data?.employmentInfo?.position}</p>
                  </div>
                  <div className="justify-end card-actions">
                    <button onClick={() => onClickEdit(data._id)} className="btn btn-primary">Edit</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="join">
            <button
              className="join-item btn"
              disabled={pagination?.page === 1}
              onClick={previousPage}
            >
              «
            </button>
            <button className="join-item btn">
              Page {pagination?.page ?? 1}
            </button>
            <button
              className="join-item btn"
              disabled={pagination?.page >= pagination?.pages}
              onClick={nextPage}
            >
              »
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default EmployeeList;
