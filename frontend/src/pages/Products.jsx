import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { productApi } from "../api/services";
import {
  Button,
  Input,
  Card,
  PageHeader,
  Spinner,
  Modal,
  Alert,
  EmptyState,
  Badge,
} from "../components/ui";

const emptyForm = { name: "", sku: "", boxSize: 8, pricePerTile: "", stockInTiles: 0 };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchProducts = () => {
    setLoading(true);
    productApi
      .getAll({ page, limit: 10, search: search || undefined })
      .then(({ data }) => {
        setProducts(data.data.products);
        setTotalPages(data.data.totalPages);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(fetchProducts, 300);
    return () => clearTimeout(timer);
  }, [page, search]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setForm({
      name: product.name,
      sku: product.sku,
      boxSize: product.boxSize,
      pricePerTile: product.pricePerTile,
      stockInTiles: product.stockInTiles,
    });
    setError("");
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...form,
        boxSize: Number(form.boxSize),
        pricePerTile: Number(form.pricePerTile),
        stockInTiles: Number(form.stockInTiles),
      };
      if (editing) {
        await productApi.update(editing._id, payload);
      } else {
        await productApi.create(payload);
      }
      setModalOpen(false);
      fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this product?")) return;
    await productApi.delete(id);
    fetchProducts();
  };

  return (
    <div>
      <PageHeader
        title="Products"
        subtitle="Manage tile products and pricing"
        action={
          <Button onClick={openCreate}>
            <Plus size={16} /> Add Product
          </Button>
        }
      />

      <Card className="mb-4">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            className="w-full rounded-lg border border-border py-2.5 pl-10 pr-4 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            placeholder="Search by name or SKU..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
      </Card>

      {loading ? (
        <Spinner />
      ) : products.length === 0 ? (
        <Card><EmptyState message="No products found" /></Card>
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr className="text-left text-muted">
                  <th className="px-5 py-3 font-medium">Product</th>
                  <th className="px-5 py-3 font-medium">SKU</th>
                  <th className="px-5 py-3 font-medium">Box Size</th>
                  <th className="px-5 py-3 font-medium">Stock</th>
                  <th className="px-5 py-3 font-medium">Price/Tile</th>
                  <th className="px-5 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id} className="border-t border-border">
                    <td className="px-5 py-3.5 font-medium text-slate-900">{p.name}</td>
                    <td className="px-5 py-3.5 text-muted">{p.sku}</td>
                    <td className="px-5 py-3.5">{p.boxSize} tiles</td>
                    <td className="px-5 py-3.5">
                      <Badge variant={p.stockInTiles < p.boxSize * 2 ? "warning" : "success"}>
                        {Math.floor(p.stockInTiles / p.boxSize)} boxes + {p.stockInTiles % p.boxSize} tiles
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">Rs. {p.pricePerTile}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex gap-1">
                        <button
                          onClick={() => openEdit(p)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-brand-600"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(p._id)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-border px-5 py-3">
              <Button variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                Previous
              </Button>
              <span className="text-sm text-muted">Page {page} of {totalPages}</span>
              <Button variant="secondary" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                Next
              </Button>
            </div>
          )}
        </Card>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Product" : "Add Product"}
      >
        <Alert message={error} />
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} required disabled={!!editing} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Box Size" type="number" min="1" value={form.boxSize} onChange={(e) => setForm({ ...form, boxSize: e.target.value })} required />
            <Input label="Price per Tile" type="number" min="0" value={form.pricePerTile} onChange={(e) => setForm({ ...form, pricePerTile: e.target.value })} required />
          </div>
          {!editing && (
            <Input label="Initial Stock (tiles)" type="number" min="0" value={form.stockInTiles} onChange={(e) => setForm({ ...form, stockInTiles: e.target.value })} />
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
