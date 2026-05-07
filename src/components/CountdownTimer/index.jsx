import React, { useState, useEffect } from "react";

const CountdownTimer = ({ startTime }) => {
  const [timeElapsed, setTimeElapsed] = useState({
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    // Convert startTime to a Date object if it's not already
    const startDateTime =
      typeof startTime === "string" ? new Date(startTime) : startTime;

    const calculateTimeElapsed = () => {
      const now = new Date();
      const difference = now - startDateTime;

      // Ensure we don't show negative time
      if (difference <= 0) {
        setTimeElapsed({ hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      const hours = Math.floor(difference / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeElapsed({ hours, minutes, seconds });
    };

    // Initial calculation
    calculateTimeElapsed();

    // Update every second
    const timer = setInterval(calculateTimeElapsed, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [startTime]);

  return (
    <span className="countdown font-poppins text-xs md:text-2xl text-[#332771]">
      <span style={{ "--value": timeElapsed.hours }}></span>h
      <span style={{ "--value": timeElapsed.minutes }}></span>m
      <span style={{ "--value": timeElapsed.seconds }}></span>s
    </span>
  );
};

export default CountdownTimer;
