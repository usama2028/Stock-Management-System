import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { customerApi } from "../api/services";
import {
  Button,
  Input,
  Card,
  PageHeader,
  Spinner,
  Modal,
  Alert,
  EmptyState,
} from "../components/ui";

const emptyForm = { name: "", phone_number: "", email: "", address: "" };

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchCustomers = () => {
    setLoading(true);
    customerApi
      .getAll()
      .then(({ data }) => setCustomers(data.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCustomers(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (customer) => {
    setEditing(customer);
    setForm({
      name: customer.name,
      phone_number: customer.phone_number,
      email: customer.email || "",
      address: customer.address,
    });
    setError("");
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editing) {
        await customerApi.update(editing._id, form);
      } else {
        await customerApi.create(form);
      }
      setModalOpen(false);
      fetchCustomers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save customer");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this customer?")) return;
    await customerApi.delete(id);
    fetchCustomers();
  };

  return (
    <div>
      <PageHeader
        title="Customers"
        subtitle="Manage your customer database"
        action={
          <Button onClick={openCreate}>
            <Plus size={16} /> Add Customer
          </Button>
        }
      />

      {loading ? (
        <Spinner />
      ) : customers.length === 0 ? (
        <Card><EmptyState message="No customers yet" /></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {customers.map((c) => (
            <Card key={c._id} className="relative">
              <div className="absolute right-3 top-3 flex gap-1">
                <button
                  onClick={() => openEdit(c)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-brand-600"
                >
                  <Pencil size={15} />
                </button>
                <button
                  onClick={() => handleDelete(c._id)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <h3 className="pr-16 text-lg font-semibold text-slate-900">{c.name}</h3>
              <div className="mt-3 space-y-1.5 text-sm text-muted">
                <p>📞 {c.phone_number}</p>
                {c.email && <p>✉️ {c.email}</p>}
                <p>📍 {c.address}</p>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Customer" : "Add Customer"}
      >
        <Alert message={error} />
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Phone Number" value={form.phone_number} onChange={(e) => setForm({ ...form, phone_number: e.target.value })} required />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
