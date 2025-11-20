import React from "react";
import CircularProgress from "@mui/material/CircularProgress";

const ButtonLoader = () => {
  return (
    <CircularProgress
      size={20}
      thickness={5}
      className="text-white dark:text-black"
    />
  );
};

export default ButtonLoader;
