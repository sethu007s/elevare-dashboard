import React from "react";
import banner from "../../assets/primavera-banner.jpg"; // add file

export default function PrimaveraP6({ openForm }) {
  const title = "Primavera P6 Project Planning & Management";

  return (
    <div className="space-y-6">
      <div className="relative rounded-2xl overflow-hidden shadow">
        <img src={banner} alt={title} className="w-full h-56 object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        <h1 className="absolute left-6 bottom-6 text-white text-3xl font-bold">
          {title}
        </h1>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow">
        <p className="text-gray-700 mb-3">
          Hands-on Primavera P6 training covering WBS, activity sequencing, calendars,
          resource & cost loading, baselines, progress updates and Earned Value.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="p-4 border rounded">
            <div className="text-sm text-gray-500">Duration</div>
            <div className="font-semibold">15 Hours (1.5 hrs/day)</div>
          </div>
          <div className="p-4 border rounded">
            <div className="text-sm text-gray-500">Schedule</div>
            <div className="font-semibold">Weekdays (Mon–Sat) — Evening</div>
          </div>
          <div className="p-4 border rounded">
            <div className="text-sm text-gray-500">Fee</div>
            <div className="font-semibold">₹10,000</div>
          </div>
        </div>

        <h3 className="font-semibold mb-2">Topics</h3>
        <ul className="list-disc list-inside text-gray-700 space-y-1">
          <li>WBS & Activity Creation</li>
          <li>Calendars, Relationships & Constraints</li>
          <li>Resource & Cost Loading</li>
          <li>Baselines, Progress & EVM</li>
          <li>Reports & Primavera best practices</li>
        </ul>

        <div className="mt-6">
          <button
            onClick={() => openForm(title)}
            className="bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700 transition"
          >
            Register Now
          </button>
        </div>
      </div>
    </div>
  );
}
