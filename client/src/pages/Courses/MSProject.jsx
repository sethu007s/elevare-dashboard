import React from "react";
import banner from "../../assets/msproject-banner.jpg"; // add file

export default function MSProject({ openForm }) {
  const title = "MS Project – Professional Project Scheduling";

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
          Practical MS Project course for planners — tasks, links, resources, leveling,
          baselines and practical schedule control for construction projects.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="p-4 border rounded">
            <div className="text-sm text-gray-500">Duration</div>
            <div className="font-semibold">12–15 Hours</div>
          </div>
          <div className="p-4 border rounded">
            <div className="text-sm text-gray-500">Schedule</div>
            <div className="font-semibold">Weekdays — Evening</div>
          </div>
          <div className="p-4 border rounded">
            <div className="text-sm text-gray-500">Fee</div>
            <div className="font-semibold">₹10,000</div>
          </div>
        </div>

        <h3 className="font-semibold mb-2">Topics</h3>
        <ul className="list-disc list-inside text-gray-700 space-y-1">
          <li>Task creation & WBS</li>
          <li>Dependencies, constraints & calendars</li>
          <li>Resource assignments & leveling</li>
          <li>Baselines & progress tracking</li>
          <li>Reporting and export options</li>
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
