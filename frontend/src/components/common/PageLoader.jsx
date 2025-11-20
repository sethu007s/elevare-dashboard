import React from "react";
import CircularProgress from "@mui/material/CircularProgress";

const PageLoader = () => {
  return (
    <div className="flex items-center justify-center h-[80vh]">
      <CircularProgress size={45} />
    </div>
  );
};

export default PageLoader;
