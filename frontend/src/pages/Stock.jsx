import { useEffect, useState } from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { stockApi, productApi } from "../api/services";
import {
  Button,
  Input,
  Select,
  Card,
  PageHeader,
  Spinner,
  Modal,
  Alert,
  Badge,
  EmptyState,
} from "../components/ui";

export default function Stock() {
  const [logs, setLogs] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState("IN");
  const [form, setForm] = useState({ productId: "", boxes: 0, tiles: 0 });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      stockApi.getLogs({ type: filter || undefined }),
      productApi.getAll({ limit: 100 }),
    ])
      .then(([logsRes, productsRes]) => {
        setLogs(logsRes.data.data.stocks);
        setProducts(productsRes.data.data.products);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [filter]);

  const openModal = (type) => {
    setModalType(type);
    setForm({ productId: "", boxes: 0, tiles: 0 });
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.productId) {
      setError("Please select a product");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const data = { boxes: Number(form.boxes), tiles: Number(form.tiles) };
      if (modalType === "IN") {
        await stockApi.addStock(form.productId, data);
      } else {
        await stockApi.removeStock(form.productId, data);
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Stock operation failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Stock Management"
        subtitle="Track stock in and stock out movements"
        action={
          <div className="flex gap-2">
            <Button onClick={() => openModal("IN")}>
              <ArrowUpRight size={16} /> Stock In
            </Button>
            <Button variant="secondary" onClick={() => openModal("OUT")}>
              <ArrowDownRight size={16} /> Stock Out
            </Button>
          </div>
        }
      />

      <Card className="mb-4">
        <Select label="Filter by type" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All movements</option>
          <option value="IN">Stock In only</option>
          <option value="OUT">Stock Out only</option>
        </Select>
      </Card>

      {loading ? (
        <Spinner />
      ) : logs.length === 0 ? (
        <Card><EmptyState message="No stock movements yet" /></Card>
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr className="text-left text-muted">
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Product</th>
                  <th className="px-5 py-3 font-medium">Type</th>
                  <th className="px-5 py-3 font-medium">Boxes</th>
                  <th className="px-5 py-3 font-medium">Tiles</th>
                  <th className="px-5 py-3 font-medium">Total Tiles</th>
                  <th className="px-5 py-3 font-medium">By</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log._id} className="border-t border-border">
                    <td className="px-5 py-3.5 text-muted">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-900">
                      {log.productId?.name || "—"}
                      <span className="ml-1 text-xs text-muted">({log.productId?.sku})</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={log.type === "IN" ? "success" : "danger"}>{log.type}</Badge>
                    </td>
                    <td className="px-5 py-3.5">{log.boxes}</td>
                    <td className="px-5 py-3.5">{log.tiles}</td>
                    <td className="px-5 py-3.5 font-medium">{log.totalTiles}</td>
                    <td className="px-5 py-3.5 text-muted">{log.createdBy?.username || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalType === "IN" ? "Add Stock" : "Remove Stock"}
      >
        <Alert message={error} />
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Product"
            value={form.productId}
            onChange={(e) => setForm({ ...form, productId: e.target.value })}
            required
          >
            <option value="">Select a product</option>
            {products.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name} — {Math.floor(p.stockInTiles / p.boxSize)} boxes + {p.stockInTiles % p.boxSize} tiles
              </option>
            ))}
          </Select>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Boxes" type="number" min="0" value={form.boxes} onChange={(e) => setForm({ ...form, boxes: e.target.value })} />
            <Input label="Extra Tiles" type="number" min="0" value={form.tiles} onChange={(e) => setForm({ ...form, tiles: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving} variant={modalType === "OUT" ? "danger" : "primary"}>
              {saving ? "Processing..." : modalType === "IN" ? "Add Stock" : "Remove Stock"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
