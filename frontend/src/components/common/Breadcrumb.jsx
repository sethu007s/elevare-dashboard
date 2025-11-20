import React from "react";
import { ChevronRight } from "@mui/icons-material";

const Breadcrumb = ({ items = [] }) => {
  return (
    <nav className="flex items-center text-sm mb-4 text-gray-600 dark:text-gray-300">

      {items.map((item, index) => (
        <div key={index} className="flex items-center">

          {/* Link */}
          {item.href ? (
            <a
              href={item.href}
              className="hover:text-blue-600 dark:hover:text-blue-400 transition"
            >
              {item.label}
            </a>
          ) : (
            <span className="font-medium">{item.label}</span>
          )}

          {/* Arrow after item (except last) */}
          {index < items.length - 1 && (
            <ChevronRight className="mx-1 text-gray-400 dark:text-gray-500" />
          )}
        </div>
      ))}
    </nav>
  );
};

export default Breadcrumb;
