import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2 } from "lucide-react";
import { invoiceApi, customerApi, productApi } from "../api/services";
import {
  Button,
  Select,
  Input,
  Card,
  PageHeader,
  Spinner,
  Alert,
} from "../components/ui";

const emptyItem = { productId: "", boxes: 0, tiles: 0 };

export default function CreateInvoice() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [customerId, setCustomerId] = useState("");
  const [items, setItems] = useState([{ ...emptyItem }]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      customerApi.getAll(),
      productApi.getAll({ limit: 100 }),
    ])
      .then(([custRes, prodRes]) => {
        setCustomers(custRes.data.data);
        setProducts(prodRes.data.data.products);
      })
      .finally(() => setLoading(false));
  }, []);

  const updateItem = (index, field, value) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    setItems(updated);
  };

  const addItem = () => setItems([...items, { ...emptyItem }]);

  const removeItem = (index) => {
    if (items.length === 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const getProduct = (id) => products.find((p) => p._id === id);

  const calculateTotal = () => {
    let totalTiles = 0;
    let totalAmount = 0;
    items.forEach((item) => {
      const product = getProduct(item.productId);
      if (!product) return;
      const tiles = Number(item.boxes) * product.boxSize + Number(item.tiles);
      totalTiles += tiles;
      totalAmount += tiles * product.pricePerTile;
    });
    return { totalTiles, totalAmount };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!customerId) {
      setError("Please select a customer");
      return;
    }
    const validItems = items.filter((i) => i.productId);
    if (validItems.length === 0) {
      setError("Add at least one product");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const { data } = await invoiceApi.create({
        customerId,
        items: validItems.map((i) => ({
          productId: i.productId,
          boxes: Number(i.boxes),
          tiles: Number(i.tiles),
        })),
      });
      navigate(`/invoices/${data.data.invoice._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create invoice");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner />;

  const { totalTiles, totalAmount } = calculateTotal();

  return (
    <div>
      <PageHeader title="New Invoice" subtitle="Create a sales invoice" />

      <Alert message={error} />

      <form onSubmit={handleSubmit}>
        <Card className="mb-4">
          <Select
            label="Customer"
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            required
          >
            <option value="">Select customer</option>
            {customers.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name} — {c.phone_number}
              </option>
            ))}
          </Select>
        </Card>

        <Card className="mb-4">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">Line Items</h3>
            <Button type="button" variant="secondary" onClick={addItem}>
              <Plus size={16} /> Add Item
            </Button>
          </div>

          <div className="space-y-4">
            {items.map((item, index) => {
              const product = getProduct(item.productId);
              const lineTiles = product
                ? Number(item.boxes) * product.boxSize + Number(item.tiles)
                : 0;
              const lineTotal = product ? lineTiles * product.pricePerTile : 0;

              return (
                <div key={index} className="rounded-lg border border-border p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-sm font-medium text-muted">Item {index + 1}</span>
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="text-slate-400 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-4">
                    <Select
                      label="Product"
                      value={item.productId}
                      onChange={(e) => updateItem(index, "productId", e.target.value)}
                    >
                      <option value="">Select product</option>
                      {products.map((p) => (
                        <option key={p._id} value={p._id}>
                          {p.name} (stock: {p.stockInTiles} tiles)
                        </option>
                      ))}
                    </Select>
                    <Input
                      label="Boxes"
                      type="number"
                      min="0"
                      value={item.boxes}
                      onChange={(e) => updateItem(index, "boxes", e.target.value)}
                    />
                    <Input
                      label="Extra Tiles"
                      type="number"
                      min="0"
                      value={item.tiles}
                      onChange={(e) => updateItem(index, "tiles", e.target.value)}
                    />
                    <div className="flex flex-col justify-end">
                      <span className="text-xs text-muted">Line Total</span>
                      <span className="text-lg font-semibold text-brand-600">
                        Rs. {lineTotal.toLocaleString()}
                      </span>
                      <span className="text-xs text-muted">{lineTiles} tiles</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted">Total Tiles</p>
              <p className="text-2xl font-bold text-slate-900">{totalTiles}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted">Grand Total</p>
              <p className="text-2xl font-bold text-brand-600">
                Rs. {totalAmount.toLocaleString()}
              </p>
            </div>
          </div>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => navigate("/invoices")}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Creating..." : "Create Invoice"}
          </Button>
        </div>
      </form>
    </div>
  );
}
