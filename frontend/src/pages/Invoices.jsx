import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Eye } from "lucide-react";
import { invoiceApi } from "../api/services";
import { Button, Card, PageHeader, Spinner, EmptyState } from "../components/ui";

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    invoiceApi
      .getAll()
      .then(({ data }) => setInvoices(data.data))
      .finally(() => setLoading(false));
  }, []);

  const formatCurrency = (n) =>
    new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 }).format(n);

  return (
    <div>
      <PageHeader
        title="Invoices"
        subtitle="View and create sales invoices"
        action={
          <Link to="/invoices/new">
            <Button><Plus size={16} /> New Invoice</Button>
          </Link>
        }
      />

      {loading ? (
        <Spinner />
      ) : invoices.length === 0 ? (
        <Card><EmptyState message="No invoices yet. Create your first sale!" /></Card>
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr className="text-left text-muted">
                  <th className="px-5 py-3 font-medium">Invoice #</th>
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Tiles Sold</th>
                  <th className="px-5 py-3 font-medium">Amount</th>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv._id} className="border-t border-border">
                    <td className="px-5 py-3.5 font-mono text-xs text-muted">
                      {inv._id.slice(-8).toUpperCase()}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-900">
                      {inv.customerId?.name || "—"}
                    </td>
                    <td className="px-5 py-3.5">{inv.totalTilesSold}</td>
                    <td className="px-5 py-3.5 font-semibold text-brand-600">
                      {formatCurrency(inv.totalAmount)}
                    </td>
                    <td className="px-5 py-3.5 text-muted">
                      {new Date(inv.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5">
                      <Link to={`/invoices/${inv._id}`}>
                        <button className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-brand-600">
                          <Eye size={15} />
                        </button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
