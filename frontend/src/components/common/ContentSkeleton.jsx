import React from "react";
import Skeleton from "@mui/material/Skeleton";

const ContentSkeleton = ({ rows = 5 }) => {
  return (
    <div className="space-y-3">
      {[...Array(rows)].map((_, i) => (
        <Skeleton
          key={i}
          height={40}
          variant="rounded"
          animation="wave"
        />
      ))}
    </div>
  );
};

export default ContentSkeleton;
