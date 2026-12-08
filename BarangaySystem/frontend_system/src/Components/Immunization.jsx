import { useState, useEffect } from "react";

const emptyImmunizationForm = {
  immunization_id: "",
  patient_id: "",
  diagnosis: "",
  vaccine_name: "",
  dose_number: "",
  date_administered: "",
  administered_by: "",
};

const Immunization = () => {
  const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");
  const API_URL = `${API_BASE}/immunization`;

  const [immunizationForm, setImmunizationForm] = useState(emptyImmunizationForm);
  const [immunizations, setImmunizations] = useState([]);
  const [immunizationLoading, setImmunizationLoading] = useState(false);
  const [immunizationError, setImmunizationError] = useState("");
  const [immunizationEditingId, setImmunizationEditingId] = useState(null);
  const [immunizationSearch, setImmunizationSearch] = useState("");
  const [formErrors, setFormErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  const resetImmunizationForm = () => {
    setImmunizationForm(emptyImmunizationForm);
    setImmunizationEditingId(null);
    setFormErrors({});
  };

  useEffect(() => {
    let cancelled = false;

    const loadImmunizations = async () => {
      setImmunizationLoading(true);
      setImmunizationError("");
      try {
        const res = await fetch(`${API_URL}/`);
        if (!res.ok) throw new Error("Failed to fetch immunization records");
        const data = await res.json();

        if (!cancelled) {
          const mapped = Array.isArray(data)
            ? data.map((i) => ({
                immunization_id: String(i.immunization_id ?? ""),
                patient_id: String(i.patient_id ?? ""),
                diagnosis: i.diagnosis ?? "",
                vaccine_name: i.vaccine_name ?? "",
                dose_number: String(i.dose_number ?? ""),
                date_administered: i.date_administered ?? "",
                administered_by: i.administered_by ?? "",
              }))
            : [];
          setImmunizations(mapped);
        }
      } catch (err) {
        if (!cancelled) {
          setImmunizationError(err.message || "Failed to load immunizations");
        }
      } finally {
        if (!cancelled) {
          setImmunizationLoading(false);
        }
      }
    };

    void loadImmunizations();

    return () => {
      cancelled = true;
    };
  }, [API_URL]);

  const filteredImmunizations = immunizations.filter((i) => {
    const term = immunizationSearch.toLowerCase();
    if (!term) return true;

    return (
      String(i.immunization_id).toLowerCase().includes(term) ||
      String(i.patient_id).toLowerCase().includes(term) ||
      (i.vaccine_name || "").toLowerCase().includes(term) ||
      (i.diagnosis || "").toLowerCase().includes(term)
    );
  });

  const handleImmunizationChange = (e) => {
    const { name, value } = e.target;
    setImmunizationForm((prev) => ({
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

    if (!immunizationForm.patient_id.trim()) errors.patient_id = "Patient ID is required";
    if (!immunizationForm.diagnosis.trim()) errors.diagnosis = "Diagnosis is required";
    if (!immunizationForm.vaccine_name.trim()) errors.vaccine_name = "Vaccine name is required";
    if (!immunizationForm.dose_number.trim()) errors.dose_number = "Dose number is required";
    if (!immunizationForm.date_administered) errors.date_administered = "Date administered is required";
    if (!immunizationForm.administered_by.trim()) errors.administered_by = "Administered by is required";

    return errors;
  };

  const handleImmunizationSubmit = async (e) => {
    e.preventDefault();

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const payload = {
      patient_id: Number(immunizationForm.patient_id),
      diagnosis: immunizationForm.diagnosis,
      vaccine_name: immunizationForm.vaccine_name,
      dose_number: Number(immunizationForm.dose_number),
      date_administered: immunizationForm.date_administered,
      administered_by: immunizationForm.administered_by,
    };

    setIsSaving(true);
    try {
      const isEditing = immunizationEditingId !== null;
      const requestUrl = isEditing ? `${API_URL}/${immunizationEditingId}` : `${API_URL}/`;
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(requestUrl, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to save immunization record");

      resetImmunizationForm();

      const reloadRes = await fetch(`${API_URL}/`);
      if (reloadRes.ok) {
        const data = await reloadRes.json();
        const mapped = Array.isArray(data)
          ? data.map((i) => ({
              immunization_id: String(i.immunization_id ?? ""),
              patient_id: String(i.patient_id ?? ""),
              diagnosis: i.diagnosis ?? "",
              vaccine_name: i.vaccine_name ?? "",
              dose_number: String(i.dose_number ?? ""),
              date_administered: i.date_administered ?? "",
              administered_by: i.administered_by ?? "",
            }))
          : [];
        setImmunizations(mapped);
      }
    } catch (err) {
      alert(err.message || "Save failed");
    } finally {
      setIsSaving(false);
    }
  };

  const handleImmunizationEdit = (record) => {
    setImmunizationForm({
      ...emptyImmunizationForm,
      immunization_id: record.immunization_id ?? "",
      patient_id: record.patient_id ?? "",
      diagnosis: record.diagnosis ?? "",
      vaccine_name: record.vaccine_name ?? "",
      dose_number: record.dose_number ?? "",
      date_administered: record.date_administered ?? "",
      administered_by: record.administered_by ?? "",
    });
    setImmunizationEditingId(record.immunization_id);
    setFormErrors({});
  };

  const handleImmunizationDelete = async (recordId) => {
    try {
      const confirmed = window.confirm("Delete this immunization record? This cannot be undone.");
      if (!confirmed) return;

      const res = await fetch(`${API_URL}/${recordId}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete immunization record");

      if (String(immunizationEditingId) === String(recordId)) {
        resetImmunizationForm();
      }

      const reloadRes = await fetch(`${API_URL}/`);
      if (reloadRes.ok) {
        const data = await reloadRes.json();
        const mapped = Array.isArray(data)
          ? data.map((i) => ({
              immunization_id: String(i.immunization_id ?? ""),
              patient_id: String(i.patient_id ?? ""),
              diagnosis: i.diagnosis ?? "",
              vaccine_name: i.vaccine_name ?? "",
              dose_number: String(i.dose_number ?? ""),
              date_administered: i.date_administered ?? "",
              administered_by: i.administered_by ?? "",
            }))
          : [];
        setImmunizations(mapped);
      }
    } catch (err) {
      alert(err.message || "Delete failed");
    }
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl bg-slate-50 p-6">
        <div className="flex flex-col gap-2 md:flex-row md:items-baseline md:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-clinicDark">
              {immunizationEditingId !== null ? "Edit Immunization Record" : "New Immunization Record"}
              {immunizationEditingId !== null && (
                <span className="ml-2 text-xs text-amber-600">Editing #{immunizationEditingId}</span>
              )}
            </h3>
            <p className="mt-1 text-sm text-gray-600">
              Enter immunization details and manage records below.
            </p>
          </div>

          {immunizationEditingId !== null && (
            <button
              type="button"
              onClick={resetImmunizationForm}
              className="mt-2 inline-flex items-center rounded-full border border-gray-300 bg-white px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-100 md:mt-0"
            >
              Cancel edit
            </button>
          )}
        </div>

        <form
          onSubmit={handleImmunizationSubmit}
          className="mt-4 grid gap-4 text-sm md:grid-cols-2 lg:grid-cols-3"
          noValidate
        >
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-clinicDark">Immunization ID</label>
              <input
                type="text"
                name="immunization_id"
                value={immunizationEditingId === null ? "" : immunizationForm.immunization_id}
                readOnly
                className="mt-1 w-full rounded-lg border border-gray-300 bg-gray-100 px-3 py-2 text-sm text-gray-700"
                placeholder={immunizationEditingId === null ? "Auto-generated by server" : ""}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-clinicDark">Patient ID</label>
              <input
                type="text"
                name="patient_id"
                value={immunizationForm.patient_id}
                onChange={handleImmunizationChange}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:border-clinicGreen focus:outline-none focus:ring-2 focus:ring-clinicGreen ${
                  formErrors.patient_id ? "border-red-400 focus:border-red-500 focus:ring-red-200" : "border-gray-300"
                }`}
              />
              {formErrors.patient_id && <p className="mt-1 text-xs text-red-600">{formErrors.patient_id}</p>}
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-clinicDark">Diagnosis</label>
              <input
                type="text"
                name="diagnosis"
                value={immunizationForm.diagnosis}
                onChange={handleImmunizationChange}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:border-clinicGreen focus:outline-none focus:ring-2 focus:ring-clinicGreen ${
                  formErrors.diagnosis ? "border-red-400 focus:border-red-500 focus:ring-red-200" : "border-gray-300"
                }`}
              />
              {formErrors.diagnosis && <p className="mt-1 text-xs text-red-600">{formErrors.diagnosis}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-clinicDark">Vaccine name</label>
              <input
                type="text"
                name="vaccine_name"
                value={immunizationForm.vaccine_name}
                onChange={handleImmunizationChange}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:border-clinicGreen focus:outline-none focus:ring-2 focus:ring-clinicGreen ${
                  formErrors.vaccine_name ? "border-red-400 focus:border-red-500 focus:ring-red-200" : "border-gray-300"
                }`}
              />
              {formErrors.vaccine_name && <p className="mt-1 text-xs text-red-600">{formErrors.vaccine_name}</p>}
            </div>
          </div>

          <div className="space-y-3 md:col-span-2 lg:col-span-1">
            <div>
              <label className="block text-xs font-medium text-clinicDark">Dose number</label>
              <input
                type="number"
                name="dose_number"
                value={immunizationForm.dose_number}
                onChange={handleImmunizationChange}
                min="1"
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:border-clinicGreen focus:outline-none focus:ring-2 focus:ring-clinicGreen ${
                  formErrors.dose_number ? "border-red-400 focus:border-red-500 focus:ring-red-200" : "border-gray-300"
                }`}
              />
              {formErrors.dose_number && <p className="mt-1 text-xs text-red-600">{formErrors.dose_number}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-clinicDark">Date administered</label>
              <input
                type="date"
                name="date_administered"
                value={immunizationForm.date_administered}
                onChange={handleImmunizationChange}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:border-clinicGreen focus:outline-none focus:ring-2 focus:ring-clinicGreen ${
                  formErrors.date_administered
                    ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                    : "border-gray-300"
                }`}
              />
              {formErrors.date_administered && (
                <p className="mt-1 text-xs text-red-600">{formErrors.date_administered}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-clinicDark">Administered by</label>
              <input
                type="text"
                name="administered_by"
                value={immunizationForm.administered_by}
                onChange={handleImmunizationChange}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:border-clinicGreen focus:outline-none focus:ring-2 focus:ring-clinicGreen ${
                  formErrors.administered_by ? "border-red-400 focus:border-red-500 focus:ring-red-200" : "border-gray-300"
                }`}
              />
              {formErrors.administered_by && (
                <p className="mt-1 text-xs text-red-600">{formErrors.administered_by}</p>
              )}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSaving}
                className={`mt-1 w-full rounded-full border border-gray-400 px-4 py-2.5 text-sm font-semibold text-black shadow-md transition ${
                  isSaving ? "bg-gray-300 cursor-not-allowed" : "bg-clinicGreen hover:bg-emerald-600"
                }`}
              >
                {isSaving
                  ? "Saving..."
                  : immunizationEditingId !== null
                  ? "Update immunization"
                  : "Save immunization"}
              </button>
            </div>
          </div>
        </form>
      </div>

      <div className="rounded-2xl border border-green-400 bg-white p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-clinicDark">Immunization records</h3>
            <p className="mt-1 text-sm text-gray-600">
              Use search to quickly find and update a record.
            </p>
          </div>

          <div className="w-full md:w-64">
            <label className="block text-xs font-medium text-clinicDark">Search immunizations</label>
            <input
              type="text"
              value={immunizationSearch}
              onChange={(e) => setImmunizationSearch(e.target.value)}
              placeholder="Search by ID, patient, vaccine..."
              className="mt-1 w-full rounded-full border border-gray-300 px-3 py-2 text-xs focus:border-clinicGreen focus:outline-none focus:ring-2 focus:ring-clinicGreen"
            />
          </div>
        </div>

        {immunizationLoading && (
          <div className="mt-3 text-sm text-gray-600">Loading immunizations...</div>
        )}
        {immunizationError && (
          <div className="mt-3 text-sm text-red-600">Error: {immunizationError}</div>
        )}

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-xs">
            <thead className="bg-green-400">
              <tr>
                <th className="px-3 py-2 text-left font-semibold text-clinicDark">Immunization ID</th>
                <th className="px-3 py-2 text-left font-semibold text-clinicDark">Patient ID</th>
                <th className="px-3 py-2 text-left font-semibold text-clinicDark">Diagnosis</th>
                <th className="px-3 py-2 text-left font-semibold text-clinicDark">Vaccine name</th>
                <th className="px-3 py-2 text-left font-semibold text-clinicDark">Dose #</th>
                <th className="px-3 py-2 text-left font-semibold text-clinicDark">Date administered</th>
                <th className="px-3 py-2 text-left font-semibold text-clinicDark">Administered by</th>
                <th className="px-3 py-2 text-left font-semibold text-clinicDark">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredImmunizations.map((i) => (
                <tr key={i.immunization_id} className="hover:bg-green-50/60">
                  <td className="px-3 py-2">{i.immunization_id}</td>
                  <td className="px-3 py-2">{i.patient_id}</td>
                  <td className="px-3 py-2">{i.diagnosis}</td>
                  <td className="px-3 py-2">{i.vaccine_name}</td>
                  <td className="px-3 py-2">{i.dose_number}</td>
                  <td className="px-3 py-2">{i.date_administered}</td>
                  <td className="px-3 py-2">{i.administered_by}</td>
                  <td className="px-3 py-2">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleImmunizationEdit(i)}
                        className="rounded-full bg-amber-500 px-3 py-1 text-[11px] font-semibold text-white hover:bg-amber-600"
                      >
                        Update
                      </button>
                      <button
                        type="button"
                        onClick={() => handleImmunizationDelete(i.immunization_id)}
                        className="rounded-full bg-red-500 px-3 py-1 text-[11px] font-semibold text-white hover:bg-red-600"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredImmunizations.length === 0 && !immunizationLoading && (
                <tr>
                  <td colSpan={8} className="px-3 py-3 text-center text-gray-500">
                    No matching immunization records. Add a new record above.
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

export default Immunization;