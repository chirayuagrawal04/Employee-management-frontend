import { useNavigate } from "react-router-dom";
import Error404Img from "../../assets/Error404.svg";

const Error404 = () => {
  const navigate = useNavigate();

  const onClickSignIn = () => {
    navigate("/feed");
  };

  return (
    <div className="w-full min-h-screen flex flex-col justify-center items-center font-poppins gap-6">
      <img className="w-1/2" src={Error404Img} />
      <p className="text-xl md:text-2xl lg:text-4xl font-semibold tracking-tight text-[#332771]">
        Page not found !
      </p>
      <button
        onClick={onClickSignIn}
        className="py-2.5 px-5 md:py-3.5 md:px-7 rounded-xl text-base tracking-normal text-white bg-[#332771] hover:bg-[#d93311] border-none cursor-pointer"
      >
        Home
      </button>
    </div>
  );
};

export default Error404;
