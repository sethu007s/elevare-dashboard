import React from "react";
import { Card, CardContent } from "@mui/material";

export default function StatCard({ icon, label, value, color }) {
  return (
    <Card
      className="dark:bg-gray-800 dark:text-white shadow-md"
      sx={{ borderLeft: `6px solid ${color}` }}
    >
      <CardContent>
        <div className="flex items-center gap-4">
          <div className="text-4xl" style={{ color }}>{icon}</div>

          <div>
            <p className="text-sm text-gray-600 dark:text-gray-300">{label}</p>
            <h2 className="text-2xl font-bold">{value}</h2>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
