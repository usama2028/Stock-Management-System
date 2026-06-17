import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Printer } from "lucide-react";
import { invoiceApi } from "../api/services";
import { Card, Spinner, Badge } from "../components/ui";

export default function InvoiceDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    invoiceApi
      .getById(id)
      .then(({ data }) => setData(data.data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner />;
  if (!data) return <p>Invoice not found</p>;

  const { invoice, items } = data;
  const formatCurrency = (n) =>
    new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 }).format(n);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link to="/invoices" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Invoice</h1>
            <p className="text-sm text-muted font-mono">#{invoice._id.slice(-8).toUpperCase()}</p>
          </div>
        </div>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <Printer size={16} /> Print
        </button>
      </div>

      <Card className="print:shadow-none">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row">
          <div>
            <h2 className="text-lg font-bold text-brand-600">TileStock</h2>
            <p className="text-sm text-muted">Tile Inventory Management</p>
          </div>
          <div className="text-right text-sm">
            <p className="text-muted">Date</p>
            <p className="font-medium">{new Date(invoice.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        <div className="mb-8 rounded-lg bg-slate-50 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Bill To</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{invoice.customerId?.name}</p>
          <p className="text-sm text-muted">{invoice.customerId?.phone_number}</p>
          <p className="text-sm text-muted">{invoice.customerId?.address}</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-border text-left text-muted">
                <th className="pb-3 font-medium">Product</th>
                <th className="pb-3 font-medium">Boxes</th>
                <th className="pb-3 font-medium">Tiles</th>
                <th className="pb-3 font-medium">Total Tiles</th>
                <th className="pb-3 font-medium">Price/Tile</th>
                <th className="pb-3 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id} className="border-b border-border">
                  <td className="py-3 font-medium text-slate-900">
                    {item.productId?.name}
                    <span className="ml-1 text-xs text-muted">({item.productId?.sku})</span>
                  </td>
                  <td className="py-3">{item.boxes}</td>
                  <td className="py-3">{item.tiles}</td>
                  <td className="py-3">{item.totalTiles}</td>
                  <td className="py-3">Rs. {item.pricePerTile}</td>
                  <td className="py-3 text-right font-medium">{formatCurrency(item.totalPrice)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex justify-end">
          <div className="w-full max-w-xs space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted">Total Tiles</span>
              <Badge variant="info">{invoice.totalTilesSold}</Badge>
            </div>
            <div className="flex justify-between border-t border-border pt-2">
              <span className="font-semibold text-slate-900">Grand Total</span>
              <span className="text-xl font-bold text-brand-600">
                {formatCurrency(invoice.totalAmount)}
              </span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
