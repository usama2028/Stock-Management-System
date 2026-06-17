import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  Users,
  FileText,
  TrendingUp,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { dashboardApi } from "../api/services";
import { Card, PageHeader, Spinner, Badge } from "../components/ui";

function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <Card className="relative overflow-hidden">
      <div className={`absolute -right-3 -top-3 h-20 w-20 rounded-full opacity-10 ${color}`} />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted">{label}</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
          {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
        </div>
        <div className={`rounded-xl p-2.5 ${color} bg-opacity-10`}>
          <Icon size={20} className={color.replace("bg-", "text-").replace("-500", "-600")} />
        </div>
      </div>
    </Card>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi
      .getStats()
      .then(({ data }) => setStats(data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const formatCurrency = (n) =>
    new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 }).format(n);

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Overview of your tile inventory and sales"
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Package}
          label="Total Products"
          value={stats.totalProducts}
          color="bg-brand-500"
        />
        <StatCard
          icon={Users}
          label="Customers"
          value={stats.totalCustomers}
          color="bg-emerald-500"
        />
        <StatCard
          icon={FileText}
          label="Invoices"
          value={stats.totalInvoices}
          sub={`${stats.totalTilesSold} tiles sold`}
          color="bg-amber-500"
        />
        <StatCard
          icon={TrendingUp}
          label="Total Revenue"
          value={formatCurrency(stats.totalRevenue)}
          sub={`Inventory: ${formatCurrency(stats.inventoryValue)}`}
          color="bg-violet-500"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">Low Stock Alert</h3>
            <Link to="/products" className="text-sm text-brand-600 hover:text-brand-700">
              View all
            </Link>
          </div>
          {stats.lowStockProducts?.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted">All products are well stocked</p>
          ) : (
            <div className="space-y-3">
              {stats.lowStockProducts?.map((p) => (
                <div key={p._id} className="flex items-center justify-between rounded-lg bg-amber-50 px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <AlertTriangle size={16} className="text-amber-600" />
                    <div>
                      <p className="text-sm font-medium text-slate-900">{p.name}</p>
                      <p className="text-xs text-muted">{p.sku}</p>
                    </div>
                  </div>
                  <Badge variant="warning">
                    {p.stockInBoxes} boxes + {p.extraTiles} tiles
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">Recent Invoices</h3>
            <Link to="/invoices" className="text-sm text-brand-600 hover:text-brand-700">
              View all
            </Link>
          </div>
          {stats.recentInvoices?.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted">No invoices yet</p>
          ) : (
            <div className="space-y-3">
              {stats.recentInvoices?.map((inv) => (
                <Link
                  key={inv._id}
                  to={`/invoices/${inv._id}`}
                  className="flex items-center justify-between rounded-lg px-3 py-2.5 transition hover:bg-slate-50"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {inv.customerId?.name || "Unknown"}
                    </p>
                    <p className="text-xs text-muted">
                      {new Date(inv.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-brand-600">
                    {formatCurrency(inv.totalAmount)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">Recent Stock Activity</h3>
            <Link to="/stock" className="text-sm text-brand-600 hover:text-brand-700">
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted">
                  <th className="pb-3 pr-4 font-medium">Product</th>
                  <th className="pb-3 pr-4 font-medium">Type</th>
                  <th className="pb-3 pr-4 font-medium">Quantity</th>
                  <th className="pb-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentStockLogs?.map((log) => (
                  <tr key={log._id} className="border-b border-border last:border-0">
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      {log.productId?.name || "—"}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant={log.type === "IN" ? "success" : "danger"}>
                        {log.type === "IN" ? (
                          <span className="flex items-center gap-1">
                            <ArrowUpRight size={12} /> IN
                          </span>
                        ) : (
                          <span className="flex items-center gap-1">
                            <ArrowDownRight size={12} /> OUT
                          </span>
                        )}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4 text-muted">
                      {log.boxes} boxes + {log.tiles} tiles ({log.totalTiles} total)
                    </td>
                    <td className="py-3 text-muted">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
