// src/components/Workplace.jsx
import { useState } from "react";
import Patient from "./Patient";
import Immunization from "./Immunization";
import Medical from "./Medical";

const Workplace = () => {
  const [activeTab, setActiveTab] = useState("patient");

  return (
    <section id="workplace" className="bg-slate-100">
      <div className="mx-auto max-w-7xl px-6 py-14">
        {/* Header + Tab buttons */}
        <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-3xl font-bold text-clinicDark">Clinic Workplace</h2>
            <p className="mt-2 text-base text-gray-700">
              Manage patient records, immunizations, and inventory in one large, easy-to-use workspace.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setActiveTab("patient")}
              className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition ${
                activeTab === "patient"
                  ? "border-clinicGreen bg-clinicGreen text-black shadow-lg"
                  : "border-gray-300 bg-white text-clinicDark hover:bg-green-50"
              }`}
            >
              Patient Records
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("immunization")}
              className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition ${
                activeTab === "immunization"
                  ? "border-clinicGreen bg-clinicGreen text-black shadow-lg"
                  : "border-gray-300 bg-white text-clinicDark hover:bg-green-50"
              }`}
            >
              Immunization History
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("inventory")}
              className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition ${
                activeTab === "inventory"
                  ? "border-clinicGreen bg-clinicGreen text-black shadow-lg"
                  : "border-gray-300 bg-white text-clinicDark hover:bg-green-50"
              }`}
            >
              Medical Inventory
            </button>
          </div>
        </div>

        {/* Main card */}
        <div className="rounded-3xl bg-white p-6 shadow-xl ring-1 ring-slate-200">
          {activeTab === "patient" && <Patient />}
          {activeTab === "immunization" && <Immunization />}
          {activeTab === "inventory" && <Medical />}
        </div>
      </div>
    </section>
  );
};

export default Workplace;