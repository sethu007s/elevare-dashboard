import React from "react";
import { IconButton } from "@mui/material";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";

const Pagination = ({
  page,
  totalPages,
  onPageChange,
}) => {
  const handlePrev = () => {
    if (page > 1) onPageChange(page - 1);
  };

  const handleNext = () => {
    if (page < totalPages) onPageChange(page + 1);
  };

  return (
    <div className="flex items-center justify-between p-4 text-sm dark:text-gray-200">

      {/* Left side: showing page info */}
      <span>
        Page <strong>{page}</strong> of <strong>{totalPages}</strong>
      </span>

      {/* Right side: buttons */}
      <div className="flex items-center gap-2">
        <IconButton
          onClick={handlePrev}
          disabled={page === 1}
          className="dark:text-white"
        >
          <ChevronLeft />
        </IconButton>

        <IconButton
          onClick={handleNext}
          disabled={page === totalPages}
          className="dark:text-white"
        >
          <ChevronRight />
        </IconButton>
      </div>
    </div>
  );
};

export default Pagination;
