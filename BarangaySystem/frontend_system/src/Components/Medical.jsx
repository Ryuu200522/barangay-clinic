import { useState, useEffect } from "react";

const emptyInventoryForm = {
  inventory_id: "",
  item_name: "",
  quantity: "",
  expiration_date: "",
  supplier: "",
  Status: "Stock",
};

const Medical = () => {
  const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");
  const API_URL = `${API_BASE}/medical`;

  const [inventoryForm, setInventoryForm] = useState(emptyInventoryForm);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [inventoryLoading, setInventoryLoading] = useState(false);
  const [inventoryError, setInventoryError] = useState("");
  const [inventoryEditingId, setInventoryEditingId] = useState(null);
  const [inventorySearch, setInventorySearch] = useState("");

  const [formErrors, setFormErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  const resetInventoryForm = () => {
    setInventoryForm(emptyInventoryForm);
    setInventoryEditingId(null);
    setFormErrors({});
  };

  // Fetch inventory on mount and when API_URL changes (same pattern as Patient)
  useEffect(() => {
    let cancelled = false;

    const loadInventory = async () => {
      setInventoryLoading(true);
      setInventoryError("");
      try {
        const res = await fetch(`${API_URL}/`);
        if (!res.ok) throw new Error("Failed to fetch inventory items");
        const data = await res.json();

        if (!cancelled) {
          const mapped = Array.isArray(data)
            ? data.map((item) => ({
                inventory_id: String(item.inventory_id ?? item.code_id ?? ""),
                item_name: item.item_name ?? "",
                quantity: String(item.quantity ?? ""),
                expiration_date: item.expiration_date ?? "",
                supplier: item.supplier ?? "",
                Status: item.Status ?? "Stock",
              }))
            : [];
          setInventoryItems(mapped);
        }
      } catch (err) {
        if (!cancelled) {
          setInventoryError(err.message || "Failed to load inventory");
        }
      } finally {
        if (!cancelled) {
          setInventoryLoading(false);
        }
      }
    };

    void loadInventory();

    return () => {
      cancelled = true;
    };
  }, [API_URL]);

  const filteredInventory = inventoryItems.filter((item) => {
    const term = inventorySearch.toLowerCase().trim();
    if (!term) return true;

    return (
      item.inventory_id.toLowerCase().includes(term) ||
      item.item_name.toLowerCase().includes(term) ||
      item.supplier.toLowerCase().includes(term) ||
      item.Status.toLowerCase().includes(term)
    );
  });

  const handleInventoryChange = (e) => {
    const { name, value } = e.target;
    setInventoryForm((prev) => ({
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

    if (!inventoryForm.item_name.trim()) {
      errors.item_name = "Item name is required";
    }
    if (!inventoryForm.quantity.trim()) {
      errors.quantity = "Quantity is required";
    }
    if (!inventoryForm.expiration_date) {
      errors.expiration_date = "Expiration date is required";
    }
    if (!inventoryForm.supplier.trim()) {
      errors.supplier = "Supplier is required";
    }
    if (!inventoryForm.Status.trim()) {
      errors.Status = "Status is required";
    }

    if (inventoryForm.quantity && Number.isNaN(Number(inventoryForm.quantity))) {
      errors.quantity = "Quantity must be a number";
    }

    return errors;
  };

  // POST /medical/ (create) and PUT /medical/{inventory_id} (update)
  const handleInventorySubmit = async (e) => {
    e.preventDefault();

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const payload = {
      item_name: inventoryForm.item_name.trim(),
      quantity: Number(inventoryForm.quantity),
      expiration_date: inventoryForm.expiration_date,
      supplier: inventoryForm.supplier.trim(),
      Status: inventoryForm.Status,
    };

    if (Number.isNaN(payload.quantity)) {
      setFormErrors({ quantity: "Quantity must be a number" });
      return;
    }

    setIsSaving(true);
    try {
      const isEditing = inventoryEditingId !== null;
      const requestUrl = isEditing
        ? `${API_URL}/${inventoryEditingId}` // FastAPI update_medical
        : `${API_URL}/`;                    // FastAPI create_medical
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(requestUrl, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to save inventory item");

      resetInventoryForm();

      // Re-fetch list to reflect changes (same idea as Patient)
      try {
        const reloadRes = await fetch(`${API_URL}/`);
        if (reloadRes.ok) {
          const data = await reloadRes.json();
          const mapped = Array.isArray(data)
            ? data.map((item) => ({
                inventory_id: String(item.inventory_id ?? item.code_id ?? ""),
                item_name: item.item_name ?? "",
                quantity: String(item.quantity ?? ""),
                expiration_date: item.expiration_date ?? "",
                supplier: item.supplier ?? "",
                Status: item.Status ?? "Stock",
              }))
            : [];
          setInventoryItems(mapped);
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

  const handleInventoryEdit = (item) => {
    setInventoryForm({
      ...emptyInventoryForm,
      inventory_id: item.inventory_id ?? "",
      item_name: item.item_name ?? "",
      quantity: item.quantity ?? "",
      expiration_date: item.expiration_date ?? "",
      supplier: item.supplier ?? "",
      Status: item.Status ?? "Stock",
    });
    setInventoryEditingId(item.inventory_id);
    setFormErrors({});
  };

  // DELETE /medical/{inventory_id}
  const handleInventoryDelete = async (itemId) => {
    try {
      const confirmed = window.confirm(
        "Delete this inventory item? This cannot be undone."
      );
      if (!confirmed) return;

      const res = await fetch(`${API_URL}/${itemId}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete inventory item");
      if (inventoryEditingId === itemId) resetInventoryForm();

      // reload list after delete
      try {
        const reloadRes = await fetch(`${API_URL}/`);
        if (reloadRes.ok) {
          const data = await reloadRes.json();
          const mapped = Array.isArray(data)
            ? data.map((item) => ({
                inventory_id: String(item.inventory_id ?? item.code_id ?? ""),
                item_name: item.item_name ?? "",
                quantity: String(item.quantity ?? ""),
                expiration_date: item.expiration_date ?? "",
                supplier: item.supplier ?? "",
                Status: item.Status ?? "Stock",
              }))
            : [];
          setInventoryItems(mapped);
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
              {inventoryEditingId !== null ? "Edit Medical Inventory" : "New Medical Inventory"}
              {inventoryEditingId !== null && (
                <span className="ml-2 text-xs text-amber-600">
                  Editing #{inventoryEditingId}
                </span>
              )}
            </h3>
            <p className="mt-1 text-sm text-gray-600">
              Track stock levels, expiry dates, and suppliers.
            </p>
          </div>

          {inventoryEditingId !== null && (
            <button
              type="button"
              onClick={resetInventoryForm}
              className="mt-2 inline-flex items-center rounded-full border border-gray-300 bg-white px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-100 md:mt-0"
            >
              Cancel edit
            </button>
          )}
        </div>

        <form
          onSubmit={handleInventorySubmit}
          className="mt-4 grid gap-4 text-sm md:grid-cols-2 lg:grid-cols-3"
          noValidate
        >
          {/* Left column */}
          <div className="space-y-3">
            {/* Inventory ID display-only */}
            <div>
              <label className="block text-xs font-medium text-clinicDark">
                Inventory ID
              </label>
              <input
                type="text"
                name="inventory_id"
                value={inventoryEditingId === null ? "" : inventoryForm.inventory_id}
                readOnly
                className="mt-1 w-full rounded-lg border border-gray-300 bg-gray-100 px-3 py-2 text-sm text-gray-700"
                placeholder={
                  inventoryEditingId === null
                    ? "Auto-generated by server"
                    : ""
                }
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-clinicDark">
                Quantity
              </label>
              <input
                type="number"
                name="quantity"
                value={inventoryForm.quantity}
                onChange={handleInventoryChange}
                min="0"
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:border-clinicGreen focus:outline-none focus:ring-2 focus:ring-clinicGreen ${
                  formErrors.quantity
                    ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                    : "border-gray-300"
                }`}
              />
              {formErrors.quantity && (
                <p className="mt-1 text-xs text-red-600">
                  {formErrors.quantity}
                </p>
              )}
            </div>
          </div>

          {/* Middle column */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-clinicDark">
                Item name
              </label>
              <input
                type="text"
                name="item_name"
                value={inventoryForm.item_name}
                onChange={handleInventoryChange}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:border-clinicGreen focus:outline-none focus:ring-2 focus:ring-clinicGreen ${
                  formErrors.item_name
                    ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                    : "border-gray-300"
                }`}
              />
              {formErrors.item_name && (
                <p className="mt-1 text-xs text-red-600">
                  {formErrors.item_name}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-clinicDark">
                Expiration date
              </label>
              <input
                type="date"
                name="expiration_date"
                value={inventoryForm.expiration_date}
                onChange={handleInventoryChange}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:border-clinicGreen focus:outline-none focus:ring-2 focus:ring-clinicGreen ${
                  formErrors.expiration_date
                    ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                    : "border-gray-300"
                }`}
              />
              {formErrors.expiration_date && (
                <p className="mt-1 text-xs text-red-600">
                  {formErrors.expiration_date}
                </p>
              )}
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-3 md:col-span-2 lg:col-span-1">
            <div>
              <label className="block text-xs font-medium text-clinicDark">
                Supplier
              </label>
              <input
                type="text"
                name="supplier"
                value={inventoryForm.supplier}
                onChange={handleInventoryChange}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:border-clinicGreen focus:outline-none focus:ring-2 focus:ring-clinicGreen ${
                  formErrors.supplier
                    ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                    : "border-gray-300"
                }`}
              />
              {formErrors.supplier && (
                <p className="mt-1 text-xs text-red-600">
                  {formErrors.supplier}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-clinicDark">
                Status
              </label>
              <select
                name="Status"
                value={inventoryForm.Status}
                onChange={handleInventoryChange}
                className={`mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm focus:border-clinicGreen focus:outline-none focus:ring-2 focus:ring-clinicGreen ${
                  formErrors.Status
                    ? "border-red-400 focus:border-red-500 focus:ring-red-200"
                    : "border-gray-300"
                }`}
              >
                <option value="Stock">Stock</option>
                <option value="Monitor">Monitor</option>
                <option value="Low Stock">Low Stock</option>
              </select>
              {formErrors.Status && (
                <p className="mt-1 text-xs text-red-600">
                  {formErrors.Status}
                </p>
              )}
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
                  : inventoryEditingId !== null
                  ? "Update inventory"
                  : "Save inventory"}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Table card */}
      <div className="rounded-2xl border border-green-400 bg-white p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-clinicDark">Inventory items</h3>
            <p className="mt-1 text-sm text-gray-600">
              Search and manage stock levels.
            </p>
          </div>

          <div className="w-full md:w-64">
            <label className="block text-xs font-medium text-clinicDark">
              Search
            </label>
            <input
              type="text"
              value={inventorySearch}
              onChange={(e) => setInventorySearch(e.target.value)}
              placeholder="Search by ID, name, supplier..."
              className="mt-1 w-full rounded-full border border-gray-300 px-3 py-2 text-xs focus:border-clinicGreen focus:outline-none focus:ring-2 focus:ring-clinicGreen"
            />
          </div>
        </div>

        {inventoryLoading && (
          <div className="mt-3 text-sm text-gray-600">
            Loading inventory...
          </div>
        )}
        {inventoryError && (
          <div className="mt-3 text-sm text-red-600">
            Error: {inventoryError}
          </div>
        )}

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-green-300 text-xs">
            <thead className="bg-green-400">
              <tr>
                <th className="px-3 py-2 text-left font-semibold text-clinicDark">
                  Inventory ID
                </th>
                <th className="px-3 py-2 text-left font-semibold text-clinicDark">
                  Item name
                </th>
                <th className="px-3 py-2 text-left font-semibold text-clinicDark">
                  Quantity
                </th>
                <th className="px-3 py-2 text-left font-semibold text-clinicDark">
                  Expiration date
                </th>
                <th className="px-3 py-2 text-left font-semibold text-clinicDark">
                  Supplier
                </th>
                <th className="px-3 py-2 text-left font-semibold text-clinicDark">
                  Status
                </th>
                <th className="px-3 py-2 text-left font-semibold text-clinicDark">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-green-300">
              {filteredInventory.map((item) => (
                <tr key={item.inventory_id} className="hover:bg-green-50/60">
                  <td className="px-3 py-2">{item.inventory_id}</td>
                  <td className="px-3 py-2">{item.item_name}</td>
                  <td className="px-3 py-2">{item.quantity}</td>
                  <td className="px-3 py-2">{item.expiration_date}</td>
                  <td className="px-3 py-2">{item.supplier}</td>
                  <td className="px-3 py-2">
                    <span
                      className={
                        item.Status === "Low Stock"
                          ? "text-red-600"
                          : item.Status === "Monitor"
                          ? "text-amber-600"
                          : "text-emerald-600"
                      }
                    >
                      {item.Status}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleInventoryEdit(item)}
                        className="rounded-full bg-amber-500 px-3 py-1 text-[11px] font-semibold text-white hover:bg-amber-600"
                      >
                        Update
                      </button>
                      <button
                        type="button"
                        onClick={() => handleInventoryDelete(item.inventory_id)}
                        className="rounded-full bg-red-500 px-3 py-1 text-[11px] font-semibold text-white hover:bg-red-600"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredInventory.length === 0 && !inventoryLoading && (
                <tr>
                  <td colSpan={7} className="px-3 py-3 text-center text-gray-500">
                    No matching inventory items.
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

export default Medical;