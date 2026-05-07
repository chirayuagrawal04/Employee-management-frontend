import heroImg from "../../assets/hero.webp";
import img11 from "../../assets/img11.webp";
import img12 from "../../assets/img12.webp";
import img13 from "../../assets/img13.webp";
import img14 from "../../assets/img14.webp";
import img21 from "../../assets/img21.webp";
import img22 from "../../assets/img22.webp";
import img23 from "../../assets/img23.webp";
import img24 from "../../assets/img24.webp";
import img31 from "../../assets/img31.webp";
import img32 from "../../assets/img32.webp";
import img33 from "../../assets/img33.webp";
import img34 from "../../assets/img34.webp";
import img41 from "../../assets/img41.webp";
import img42 from "../../assets/img42.webp";
import img43 from "../../assets/img43.webp";
import img44 from "../../assets/img44.webp";

const Hero = () => {
  return (
    <div className="mx-auto py-12 flex flex-col justify-start items-center font-poppins px-3 md:px-12">
      {/* Hero section */}
      <div className="w-full flex flex-col justify-center items-center gap-12 py-5">
        <div className="flex flex-col justify-center items-center gap-4 tracking-tight">
          <p className="text-[#D84426] text-3xl md:text-5xl font-semibold text-center">
            Welcome to <span className="text-[#332771]">Mindefy</span>
          </p>
          <p className="text-[#D84426] text-4xl md:text-6xl font-semibold text-center">
            Fueling Your Growth through
          </p>
          <p className="text-[#332771] text-4xl md:text-6xl font-semibold text-center">
            अभ्युदय (Emergence)
          </p>
        </div>
        <div className="w-[90%] rounded-3xl overflow-hidden">
          <img className="w-full" src={heroImg} alt="Mindefy" />
        </div>
      </div>

      {/* Past Events & Celebrations section */}
      <div className="flex flex-col justify-center items-center gap-10 md:gap-20 pt-10 md:pt-14 pb-8 md:pb-12">
        <p className="text-[#1B2128] text-3xl md:text-5xl font-bold text-center">
          Past Events & Celebrations
        </p>
        <div className="w-full flex flex-col justify-center items-center gap-12 md:gap-20">
          {/* First event - normal order */}
          <div className="w-full flex flex-col-reverse md:flex-row justify-between items-center gap-6 md:gap-11">
            {/* Images section */}
            <div className="w-full md:w-1/2 flex justify-center items-start gap-2 md:gap-4">
              <img className="w-[68.3%]" src={img11} alt="Festive celebration" />
              <div className="flex flex-col justify-between items-center self-stretch">
                <img
                  className="w-full aspect-[188/112] object-cover"
                  src={img12}
                  alt="Festive moment"
                />
                <img
                  className="w-full aspect-[188/112] object-cover"
                  src={img13}
                  alt="Festive celebration"
                />
                <img
                  className="w-full aspect-[188/112] object-cover"
                  src={img14}
                  alt="Team celebration"
                />
              </div>
            </div>

            {/* Text section */}
            <div className="w-full md:w-1/2 flex flex-col justify-center items-start text-[#1B2128] gap-4 md:gap-6">
              <p className="font-bold text-2xl md:text-3xl tracking-tight">
                Celebrating Festive
                <br />
                Moments at Mindefy! 🎉
              </p>
              <p className="font-normal text-xl md:text-3xl tracking-tighter text-left">
                Mindefy was filled with joy, colors, and togetherness as we
                embraced the festive spirit. From traditional rituals to fun
                activities, every moment showcased our vibrant culture and
                strong team bonds.
              </p>
            </div>
          </div>

          {/* Second event - reversed order */}
          <div className="w-full flex flex-col-reverse md:flex-row-reverse justify-between items-center gap-6 md:gap-11">
            {/* Images section */}
            <div className="w-full md:w-1/2 flex justify-center items-start gap-2 md:gap-4">
              <img className="w-[68.3%]" src={img21} alt="Fun Friday" />
              <div className="flex flex-col justify-between items-center self-stretch">
                <img
                  className="w-full aspect-[188/112] object-cover"
                  src={img22}
                  alt="Fun activity"
                />
                <img
                  className="w-full aspect-[188/112] object-cover"
                  src={img23}
                  alt="Team games"
                />
                <img
                  className="w-full aspect-[188/112] object-cover"
                  src={img24}
                  alt="Team bonding"
                />
              </div>
            </div>

            {/* Text section */}
            <div className="w-full md:w-1/2 flex flex-col justify-center items-start text-[#1B2128] gap-4 md:gap-6">
              <p className="font-bold text-2xl md:text-3xl tracking-tight">
                Fun Friday at Mindefy!
              </p>
              <p className="font-normal text-xl md:text-3xl tracking-tighter text-left">
                Laughter, games, and great vibes filled the day as Mindefy
                hosted a Fun Friday activity! It was all about unwinding,
                connecting, and recharging together.
              </p>
            </div>
          </div>

          {/* Third event - normal order */}
          <div className="w-full flex flex-col-reverse md:flex-row justify-between items-center gap-6 md:gap-11">
            {/* Images section */}
            <div className="w-full md:w-1/2 flex justify-center items-start gap-2 md:gap-4">
              <img className="w-[68.3%]" src={img31} alt="Team outing" />
              <div className="flex flex-col justify-between items-center self-stretch">
                <img
                  className="w-full aspect-[188/112] object-cover"
                  src={img32}
                  alt="Team activity"
                />
                <img
                  className="w-full aspect-[188/112] object-cover"
                  src={img33}
                  alt="Outdoor event"
                />
                <img
                  className="w-full aspect-[188/112] object-cover"
                  src={img34}
                  alt="Team building"
                />
              </div>
            </div>

            {/* Text section */}
            <div className="w-full md:w-1/2 flex flex-col justify-center items-start text-[#1B2128] gap-4 md:gap-6">
              <p className="font-bold text-2xl md:text-3xl tracking-tight">
                Beyond Boundaries:
                <br />
                Mindefy Team Outing! 🌍
              </p>
              <p className="font-normal text-xl md:text-3xl tracking-tighter text-left">
                Stepping out of the office, embracing new experiences, and
                strengthening bonds—our recent outing was all about pushing
                boundaries and celebrating our team's spirit.
              </p>
            </div>
          </div>

          {/* Fourth event - reversed order */}
          <div className="w-full flex flex-col-reverse md:flex-row-reverse justify-between items-center gap-6 md:gap-11">
            {/* Images section */}
            <div className="w-full md:w-1/2 flex justify-center items-start gap-2 md:gap-4">
              <img className="w-[68.3%]" src={img41} alt="Special celebration" />
              <div className="flex flex-col justify-between items-center self-stretch">
                <img
                  className="w-full aspect-[188/112] object-cover"
                  src={img42}
                  alt="Birthday celebration"
                />
                <img
                  className="w-full aspect-[188/112] object-cover"
                  src={img43}
                  alt="Work anniversary"
                />
                <img
                  className="w-full aspect-[188/112] object-cover"
                  src={img44}
                  alt="Team celebration"
                />
              </div>
            </div>

            {/* Text section */}
            <div className="w-full md:w-1/2 flex flex-col justify-center items-start text-[#1B2128] gap-4 md:gap-6">
              <p className="font-bold text-2xl md:text-3xl tracking-tight">
                Celebrating Special
                <br />
                Moments at Mindefy! 🎉
              </p>
              <p className="font-normal text-xl md:text-3xl tracking-tighter text-left">
                From birthdays to work anniversaries, every special day is a
                reason to celebrate at Mindefy! We cherish these milestones,
                creating joyful memories and spreading smiles.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;