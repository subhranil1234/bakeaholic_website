import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Camera,
  Clock,
  Package,
  Plus,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { useBakeryStore } from '../../stores/useBakeryStore';
import { formatINR, formatShortDate } from '../../utils/format';

export function AdminDashboardPage() {
  const products = useBakeryStore((s) => s.products);
  const orders = useBakeryStore((s) => s.orders);
  const bakeWall = useBakeryStore((s) => s.bakeWall);
  const activityLog = useBakeryStore((s) => s.activityLog);

  const stats = useMemo(() => {
    const availableProducts = products.filter((p) => p.available).length;
    const pendingEnquiries = orders.filter(
      (o) => o.status === 'new_enquiry' || o.status === 'under_review'
    ).length;
    const customEnquiries = orders.filter((o) => o.cake.branch === 'custom').length;
    const pendingWall = bakeWall.filter((b) => b.status === 'pending').length;

    return {
      totalProducts: products.length,
      availableProducts,
      totalEnquiries: orders.length,
      pendingEnquiries,
      customEnquiries,
      pendingWall,
    };
  }, [products, orders, bakeWall]);

  const chartData = useMemo(() => {
    const counts = {
      New: orders.filter((o) => o.status === 'new_enquiry').length,
      Reviewing: orders.filter((o) => o.status === 'under_review').length,
      Quoted: orders.filter((o) => o.status === 'quotation_provided').length,
      Confirmed: orders.filter((o) => o.status === 'confirmed').length,
      Prep: orders.filter((o) => o.status === 'in_preparation' || o.status === 'ready').length,
      Done: orders.filter((o) => o.status === 'completed').length,
    };
    return Object.entries(counts).map(([stage, count]) => ({ stage, count }));
  }, [orders]);

  return (
    <div className="space-y-6">
      {/* Live Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-[#E8D8DF] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#8C1556]">
            <span>Bakery Products</span>
            <Package className="h-4 w-4 text-[#CC117B]" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#33201E]">
            {stats.totalProducts}
          </p>
          <p className="mt-1 text-xs text-[#33201E]/65">
            {stats.availableProducts} currently available
          </p>
        </div>

        <div className="rounded-2xl border border-[#E8D8DF] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#8C1556]">
            <span>Order Enquiries</span>
            <ShoppingBag className="h-4 w-4 text-[#CC117B]" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#33201E]">
            {stats.totalEnquiries}
          </p>
          <p className="mt-1 text-xs text-[#33201E]/65">
            {stats.pendingEnquiries} awaiting review · {stats.customEnquiries} custom cakes
          </p>
        </div>

        <div className="rounded-2xl border border-[#E8D8DF] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#8C1556]">
            <span>Pending Bake Wall</span>
            <Camera className="h-4 w-4 text-[#CC117B]" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#33201E]">
            {stats.pendingWall}
          </p>
          <p className="mt-1 text-xs text-[#33201E]/65">
            {bakeWall.filter((b) => b.status === 'approved').length} published memories
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2.5">
        <Link
          to="/admin/products"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#CC117B] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#8C1556]"
        >
          <Plus className="h-4 w-4" />
          Manage Products
        </Link>
        <Link
          to="/admin/orders"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8D8DF] bg-white px-4 py-2.5 text-xs font-bold text-[#33201E] hover:border-[#CC117B]"
        >
          View Order Enquiries
        </Link>
        <Link
          to="/admin/cafe"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#641522]/30 bg-[#FFCA00]/20 px-4 py-2.5 text-xs font-bold text-[#641522]"
        >
          Addaholic Recommendations
        </Link>
        <Link
          to="/admin/bake-wall"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8D8DF] bg-white px-4 py-2.5 text-xs font-bold text-[#33201E] hover:border-[#CC117B]"
        >
          Moderate Bake Wall
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Enquiry Pipeline Chart */}
        <div className="rounded-2xl border border-[#E8D8DF] bg-white p-5 lg:col-span-7">
          <h2 className="text-base font-bold text-[#33201E]">
            Enquiries by Stage (Live Store)
          </h2>
          <p className="text-xs text-[#33201E]/60">
            Calculated directly from submitted customer enquiries
          </p>
          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8D8DF" />
                <XAxis dataKey="stage" tick={{ fontSize: 12, fill: '#33201E' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#33201E' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#CC117B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Admin Activity */}
        <div className="rounded-2xl border border-[#E8D8DF] bg-white p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#33201E]">Recent Activity</h2>
            <Clock className="h-4 w-4 text-[#8C1556]" />
          </div>
          <ul className="mt-4 max-h-60 space-y-3 overflow-y-auto pr-1 text-xs">
            {activityLog.slice(0, 10).map((log) => (
              <li
                key={log.id}
                className="border-b border-[#E8D8DF]/60 pb-2.5 last:border-none"
              >
                <p className="font-bold text-[#33201E]">{log.action}</p>
                <p className="text-[#33201E]/70">{log.detail}</p>
                <p className="mt-0.5 text-[10px] text-[#33201E]/45">
                  {formatShortDate(log.timestamp)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Recent Order Enquiries */}
      <div className="rounded-2xl border border-[#E8D8DF] bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#33201E]">Recent Order Enquiries</h2>
          <Link to="/admin/orders" className="text-xs font-bold text-[#CC117B] underline">
            See All
          </Link>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#E8D8DF] text-[#8C1556]">
                <th className="py-2.5 pr-4">Enquiry ID</th>
                <th className="py-2.5 pr-4">Customer</th>
                <th className="py-2.5 pr-4">Cake</th>
                <th className="py-2.5 pr-4">Est. Total</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 5).map((order) => (
                <tr key={order.id} className="border-b border-[#E8D8DF]/50">
                  <td className="py-3 pr-4 font-bold">{order.enquiryCode}</td>
                  <td className="py-3 pr-4">
                    <p className="font-semibold">{order.customer.name}</p>
                    <p className="text-[#33201E]/60">{order.customer.phone}</p>
                  </td>
                  <td className="py-3 pr-4">
                    <p className="font-medium">{order.cake.productName}</p>
                    {order.cake.branch === 'custom' && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#B7791F]">
                        <Sparkles className="h-3 w-3" />
                        Custom
                      </span>
                    )}
                  </td>
                  <td className="py-3 pr-4 font-bold text-[#8C1556]">
                    {formatINR(order.estimatedTotal)}
                  </td>
                  <td className="py-3">
                    <span className="rounded-full bg-[#F8DCE9] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#8C1556]">
                      {order.status.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
