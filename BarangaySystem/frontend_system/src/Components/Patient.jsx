import { useState, useEffect } from "react";

const emptyPatientForm = {
  patient_id: "",
  first_name: "",
  last_name: "",
  birth_date: "",
  gender: "",
  address: "",
  contact_no: "",
  email: "",
};

const Patient = () => {
  // Adjust this if your FastAPI app includes the router with a prefix, e.g. "/api"
  const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");
  const API_URL = `${API_BASE}/patients`;

  const [patientForm, setPatientForm] = useState(emptyPatientForm);
  const [patients, setPatients] = useState([]);
  const [patientsLoading, setPatientsLoading] = useState(false);
  const [patientsError, setPatientsError] = useState("");
  const [patientEditingId, setPatientEditingId] = useState(null);
  const [patientSearch, setPatientSearch] = useState("");

  const [formErrors, setFormErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  const resetPatientForm = () => {
    setPatientForm(emptyPatientForm);
    setPatientEditingId(null);
    setFormErrors({});
  };

  // Fetch patients on mount and when API_URL changes
  useEffect(() => {
    let cancelled = false;

    const loadPatients = async () => {
      setPatientsLoading(true);
      setPatientsError("");
      try {
        const res = await fetch(`${API_URL}/`);
        if (!res.ok) throw new Error("Failed to fetch patients");
        const data = await res.json();

        if (!cancelled) {
          const mapped = Array.isArray(data)
            ? data.map((p) => ({
                patient_id: String(p.patient_id ?? ""),
                first_name: p.first_name ?? "",
                last_name: p.last_name ?? "",
                birth_date: p.birth_date ?? "",
                gender: p.gender ?? "",
                address: p.address ?? "",
                contact_no: p.contact_no ?? "",
                email: p.email ?? "",
              }))
            : [];
          setPatients(mapped);
        }
      } catch (err) {
        if (!cancelled) {
          setPatientsError(err.message || "Failed to load patients");
        }
      } finally {
        if (!cancelled) {
          setPatientsLoading(false);
        }
      }
    };

    void loadPatients();

    return () => {
      cancelled = true;
    };
  }, [API_URL]);

  const filteredPatients = patients.filter((p) => {
    const term = patientSearch.toLowerCase();
    if (!term) return true;

    return (
      String(p.patient_id).toLowerCase().includes(term) ||
      (p.first_name || "").toLowerCase().includes(term) ||
      (p.last_name || "").toLowerCase().includes(term) ||
      (p.email || "").toLowerCase().includes(term)
    );
  });

  const handlePatientChange = (e) => {
    const { name, value } = e.target;
    setPatientForm((prev) => ({
      ...prev,
      [name]: value,
    }));
    setFormErrors((prev) => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const validateForm = () => {
    const errors = {};

    if (!patientForm.first_name.trim()) {
      errors.first_name = "First name is required";
    }
    if (!patientForm.last_name.trim()) {
      errors.last_name = "Last name is required";
    }
    if (!patientForm.birth_date) {
      errors.birth_date = "Birth date is required";
    }
    if (!patientForm.gender) {
      errors.gender = "Gender is required";
    }
    if (!patientForm.contact_no.trim()) {
      errors.contact_no = "Contact number is required";
    }

    if (!patientForm.email.trim()) {
      errors.email = "Email is required";
    } else {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(patientForm.email)) {
        errors.email = "Enter a valid email address";
      }
    }
  

    return errors;
  };

  // POST /patients/ (create) and PUT /patients/{patient_id} (update)
  const handlePatientSubmit = async (e) => {
    e.preventDefault();

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const payload = {
      first_name: patientForm.first_name,
      last_name: patientForm.last_name,
      birth_date: patientForm.birth_date,
      gender: patientForm.gender,
      address: patientForm.address,
      contact_no: patientForm.contact_no,
      email: patientForm.email,
    };

    setIsSaving(true);
    try {
      const isEditing = patientEditingId !== null;
      const requestUrl = isEditing
        ? `${API_URL}/${patientEditingId}` // FastAPI update_barangayinfo
        : `${API_URL}/`;                  // FastAPI create_barangayinfo
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(requestUrl, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to save patient record, possibly due to duplicate email");
      

      // Optionally read updated record from res.json(), but refetching is simple
      resetPatientForm();

      // Re-fetch list to reflect changes
      // Reuse the same effect logic by calling loadPatients logic here:
      try {
        const reloadRes = await fetch(`${API_URL}/`);
        if (reloadRes.ok) {
          const data = await reloadRes.json();
          const mapped = Array.isArray(data)
            ? data.map((p) => ({
                patient_id: String(p.patient_id ?? ""),
                first_name: p.first_name ?? "",
                last_name: p.last_name ?? "",
                birth_date: p.birth_date ?? "",
                gender: p.gender ?? "",
                address: p.address ?? "",
                contact_no: p.contact_no ?? "",
                email: p.email ?? "",
              }))
            : [];
          setPatients(mapped);
        }
      } catch {
        // silently ignore reload error; main save already succeeded
      }
    } catch (err) {
      alert(err.message || "Save failed");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePatientEdit = (patient) => {
    setPatientForm({
      ...emptyPatientForm,
      patient_id: patient.patient_id ?? "",
      first_name: patient.first_name ?? "",
      last_name: patient.last_name ?? "",
      birth_date: patient.birth_date ?? "",
      gender: patient.gender ?? "",
      address: patient.address ?? "",
      contact_no: patient.contact_no ?? "",
      email: patient.email ?? "",
    });
    setPatientEditingId(patient.patient_id);
    setFormErrors({});
  };

  // DELETE /patients/{patient_id}
  const handlePatientDelete = async (patient_id) => {
    try {
      const confirmed = window.confirm(
        "Delete this patient record? This cannot be undone."
      );
      if (!confirmed) return;

      const res = await fetch(`${API_URL}/${patient_id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete patient");
      if (patientEditingId === patient_id) resetPatientForm();

      // reload list after delete
      try {
        const reloadRes = await fetch(`${API_URL}/`);
        if (reloadRes.ok) {
          const data = await reloadRes.json();
          const mapped = Array.isArray(data)
            ? data.map((p) => ({
                patient_id: String(p.patient_id ?? ""),
                first_name: p.first_name ?? "",
                last_name: p.last_name ?? "",
                birth_date: p.birth_date ?? "",
                gender: p.gender ?? "",
                address: p.address ?? "",
                contact_no: p.contact_no ?? "",
                email: p.email ?? "",
              }))
            : [];
          setPatients(mapped);
        }
      } catch {
        // ignore reload error
      }
    } catch (err) {
      alert(err.message || "Delete failed");
    }
  };

  return (
    <div className="space-y-8">
      {/* Form card */}
      <div className="rounded-2xl bg-slate-50 p-6">
        <div className="flex flex-col gap-2 md:flex-row md:items-baseline md:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-clinicDark">
              {patientEditingId !== null ? "Edit Patient Record" : "New Patient Record"}
              {patientEditingId !== null && (
                <span className="ml-2 text-xs text-amber-600">
                  Editing #{patientEditingId}
                </span>
              )}
            </h3>
            <p className="mt-1 text-sm text-gray-600">
              Enter patient details and manage records below.
            </p>
          </div>

          {patientEditingId !== null && (
            <button
              type="button"
              onClick={resetPatientForm}
              className="mt-2 inline-flex items-center rounded-full border border-gray-300 bg-white px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-100 md:mt-0"
            >
              Cancel edit
            </button>
          )}
        </div>

        <form
          onSubmit={handlePatientSubmit}
          className="mt-4 grid gap-4 text-sm md:grid-cols-2 lg:grid-cols-3"
          noValidate
        >
          {/* Left column */}
          <div className="space-y-3">
            {/* Patient ID display-only */}
            <div>
              <label className="block text-xs font-medium text-clinicDark">
                Patient ID
              </label>
              <input
                type="text"
                name="patient_id"
                value={patientEditingId === null ? "" : patientForm.patient_id}
                readOnly
                className="mt-1 w-full rounded-lg border border-gray-300 bg-gray-100 px-3 py-2 text-sm text-gray-700"
                placeholder={
                  patientEditingId === null
                    ? "Auto-generated by server"
                    : ""
                }
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-clinicDark">
                Birth date
              </label>
              <input
                type="date"
                name="birth_date"
                value={patientForm.birth_date}
                onChange={handlePatientChange}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:border-clinicGreen focus:outline-none focus:ring-2 focus:ring-clinicGreen ${
                  formErrors.birth_date
                    ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                    : "border-gray-300"
                }`}
              />
              {formErrors.birth_date && (
                <p className="mt-1 text-xs text-red-600">{formErrors.birth_date}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-clinicDark">
                Gender
              </label>
              <select
                name="gender"
                value={patientForm.gender}
                onChange={handlePatientChange}
                className={`mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm focus:border-clinicGreen focus:outline-none focus:ring-2 focus:ring-clinicGreen ${
                  formErrors.gender
                    ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                    : "border-gray-300"
                }`}
              >
                <option value="">Select</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
              {formErrors.gender && (
                <p className="mt-1 text-xs text-red-600">{formErrors.gender}</p>
              )}
            </div>
          </div>

          {/* Middle column */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-clinicDark">
                First name
              </label>
              <input
                type="text"
                name="first_name"
                value={patientForm.first_name}
                onChange={handlePatientChange}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:border-clinicGreen focus:outline-none focus:ring-2 focus:ring-clinicGreen ${
                  formErrors.first_name
                    ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                    : "border-gray-300"
                }`}
              />
              {formErrors.first_name && (
                <p className="mt-1 text-xs text-red-600">{formErrors.first_name}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-clinicDark">
                Last name
              </label>
              <input
                type="text"
                name="last_name"
                value={patientForm.last_name}
                onChange={handlePatientChange}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:border-clinicGreen focus:outline-none focus:ring-2 focus:ring-clinicGreen ${
                  formErrors.last_name
                    ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                    : "border-gray-300"
                }`}
              />
              {formErrors.last_name && (
                <p className="mt-1 text-xs text-red-600">{formErrors.last_name}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-clinicDark">
                Contact number
              </label>
              <input
                type="text"
                name="contact_no"
                value={patientForm.contact_no}
                onChange={handlePatientChange}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:border-clinicGreen focus:outline-none focus:ring-2 focus:ring-clinicGreen ${
                  formErrors.contact_no
                    ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                    : "border-gray-300"
                }`}
              />
              {formErrors.contact_no && (
                <p className="mt-1 text-xs text-red-600">{formErrors.contact_no}</p>
              )}
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-3 md:col-span-2 lg:col-span-1">
            <div>
              <label className="block text-xs font-medium text-clinicDark">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={patientForm.email}
                onChange={handlePatientChange}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:border-clinicGreen focus:outline-none focus:ring-2 focus:ring-clinicGreen ${
                  formErrors.email
                    ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                    : "border-gray-300"
                }`}
              />
              {formErrors.email && (
                <p className="mt-1 text-xs text-red-600">{formErrors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-clinicDark">
                Address
              </label>
              <input
                type="text"
                name="address"
                value={patientForm.address}
                onChange={handlePatientChange}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-clinicGreen focus:outline-none focus:ring-2 focus:ring-clinicGreen"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSaving}
                className={`mt-1 w-full rounded-full border border-gray-400 px-4 py-2.5 text-sm font-semibold text-black shadow-md transition ${
                  isSaving
                    ? "bg-gray-300 cursor-not-allowed"
                    : "bg-clinicGreen hover:bg-emerald-600"
                }`}
              >
                {isSaving
                  ? "Saving..."
                  : patientEditingId !== null
                  ? "Update patient"
                  : "Save patient"}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Table card */}
      <div className="rounded-2xl border border-green-400 bg-white p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-clinicDark">Patient records</h3>
            <p className="mt-1 text-sm text-gray-600">
              Use search to quickly find and update a record.
            </p>
          </div>

          <div className="w-full md:w-64">
            <label className="block text-xs font-medium text-clinicDark">
              Search patients
            </label>
            <input
              type="text"
              value={patientSearch}
              onChange={(e) => setPatientSearch(e.target.value)}
              placeholder="Search by ID, name, email..."
              className="mt-1 w-full rounded-full border border-gray-300 px-3 py-2 text-xs focus:border-clinicGreen focus:outline-none focus:ring-2 focus:ring-clinicGreen"
            />
          </div>
        </div>

        {patientsLoading && (
          <div className="mt-3 text-sm text-gray-600">Loading patients...</div>
        )}
        {patientsError && (
          <div className="mt-3 text-sm text-red-600">Error: {patientsError}</div>
        )}

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-xs">
            <thead className="bg-green-400">
              <tr>
                <th className="px-3 py-2 text-left font-semibold text-clinicDark">
                  Patient ID
                </th>
                <th className="px-3 py-2 text-left font-semibold text-clinicDark">
                  Name
                </th>
                <th className="px-3 py-2 text-left font-semibold text-clinicDark">
                  Birth date
                </th>
                <th className="px-3 py-2 text-left font-semibold text-clinicDark">
                  Gender
                </th>
                <th className="px-3 py-2 text-left font-semibold text-clinicDark">
                  Contact
                </th>
                <th className="px-3 py-2 text-left font-semibold text-clinicDark">
                  Email
                </th>
                <th className="px-3 py-2 text-left font-semibold text-clinicDark">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredPatients.map((p) => (
                <tr key={p.patient_id} className="hover:bg-green-50/60">
                  <td className="px-3 py-2">{p.patient_id}</td>
                  <td className="px-3 py-2">
                    {p.first_name} {p.last_name}
                  </td>
                  <td className="px-3 py-2">{p.birth_date}</td>
                  <td className="px-3 py-2">{p.gender}</td>
                  <td className="px-3 py-2">{p.contact_no}</td>
                  <td className="px-3 py-2">{p.email}</td>
                  <td className="px-3 py-2">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handlePatientEdit(p)}
                        className="rounded-full bg-amber-500 px-3 py-1 text-[11px] font-semibold text-white hover:bg-amber-600"
                      >
                        Update
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePatientDelete(p.patient_id)}
                        className="rounded-full bg-red-500 px-3 py-1 text-[11px] font-semibold text-white hover:bg-red-600"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredPatients.length === 0 && !patientsLoading && (
                <tr>
                  <td colSpan={7} className="px-3 py-3 text-center text-gray-500">
                    No matching patient records. Add a new record above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Patient;