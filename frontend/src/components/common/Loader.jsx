import React from "react";
import CircularProgress from "@mui/material/CircularProgress";

const Loader = ({ full }) => {
  if (full) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white/60 dark:bg-black/40 backdrop-blur-sm z-[9999]">
        <CircularProgress />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-6">
      <CircularProgress size={30} />
    </div>
  );
};

export default Loader;
