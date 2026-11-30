import { useMemo, useState } from 'react';
import {
  Download,
  Eye,
  MessageCircle,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useBakeryStore } from '../../stores/useBakeryStore';
import type { OrderEnquiry, OrderStatus } from '../../types/domain';
import { buildWhatsAppUrl, formatINR, formatShortDate } from '../../utils/format';
import { DigitalOrderSlip } from '../../components/ordering/DigitalOrderSlip';
import { MediaImage } from '../../components/common/MediaImage';

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: 'new_enquiry', label: 'New Enquiry' },
  { value: 'under_review', label: 'Under Review' },
  { value: 'quotation_provided', label: 'Quotation Provided' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'in_preparation', label: 'In Preparation' },
  { value: 'ready', label: 'Ready' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export function AdminOrdersPage() {
  const orders = useBakeryStore((s) => s.orders);
  const settings = useBakeryStore((s) => s.settings);
  const updateOrderStatus = useBakeryStore((s) => s.updateOrderStatus);
  const showToast = useBakeryStore((s) => s.showToast);

  const [query, setQuery] = useState('');
  const [branchFilter, setBranchFilter] = useState<'all' | 'ready_made' | 'custom'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [activeOrder, setActiveOrder] = useState<OrderEnquiry | null>(null);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (branchFilter !== 'all' && o.cake.branch !== branchFilter) return false;
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = `${o.enquiryCode} ${o.customer.name} ${o.customer.phone} ${o.cake.productName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, branchFilter, statusFilter, query]);

  const exportCsv = () => {
    const header = [
      'EnquiryCode',
      'Date',
      'Status',
      'Branch',
      'CustomerName',
      'Phone',
      'Cake',
      'AccessoriesCount',
      'CafeItemsCount',
      'EstimatedTotal',
    ];
    const rows = filtered.map((o) => [
      o.enquiryCode,
      o.createdAt,
      o.status,
      o.cake.branch,
      `"${o.customer.name.replace(/"/g, '""')}"`,
      `"${o.customer.phone}"`,
      `"${o.cake.productName.replace(/"/g, '""')}"`,
      String(o.accessories.length),
      String(o.cafeItems.length),
      String(o.estimatedTotal),
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bakeaholic-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported filtered enquiries to CSV.');
  };

  return (
    <div className="space-y-5">
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8D8DF] bg-white p-4">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#33201E]/45" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ID, customer, phone..."
              className="w-full rounded-xl border border-[#E8D8DF] py-2 pr-3 pl-9 text-sm"
            />
          </div>

          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value as 'all' | 'ready_made' | 'custom')}
            className="rounded-xl border border-[#E8D8DF] px-3 py-2 text-sm"
          >
            <option value="all">All Branches</option>
            <option value="ready_made">Ready-Made Cakes</option>
            <option value="custom">Custom Cakes</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-[#E8D8DF] px-3 py-2 text-sm"
          >
            <option value="all">All Statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8D8DF] bg-[#FFF7F9] px-4 py-2 text-xs font-bold text-[#8C1556] hover:border-[#CC117B]"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#E8D8DF] bg-white">
        <table className="w-full min-w-[820px] text-left text-xs">
          <thead className="border-b border-[#E8D8DF] bg-[#FFF7F9] text-[#8C1556]">
            <tr>
              <th className="px-4 py-3">Enquiry ID</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Cake &amp; Add-ons</th>
              <th className="px-4 py-3">Schedule</th>
              <th className="px-4 py-3">Est. Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((order) => (
              <tr key={order.id} className="border-b border-[#E8D8DF]/60">
                <td className="px-4 py-3">
                  <p className="font-bold text-[#33201E]">{order.enquiryCode}</p>
                  <p className="text-[11px] text-[#33201E]/55">
                    {formatShortDate(order.createdAt)}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <p className="font-bold text-[#33201E]">{order.customer.name}</p>
                  <p className="text-[#33201E]/65">{order.customer.phone}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="font-semibold text-[#33201E]">{order.cake.productName}</p>
                  <div className="mt-0.5 flex flex-wrap gap-1.5 text-[10px]">
                    {order.cake.branch === 'custom' && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-[#B7791F]/15 px-1.5 py-0.5 font-bold text-[#B7791F]">
                        <Sparkles className="h-2.5 w-2.5" />
                        Custom
                      </span>
                    )}
                    {order.accessories.length > 0 && (
                      <span className="rounded bg-[#F8DCE9] px-1.5 py-0.5 font-semibold text-[#8C1556]">
                        +{order.accessories.length} acc
                      </span>
                    )}
                    {order.cafeItems.length > 0 && (
                      <span className="rounded bg-[#FFCA00]/35 px-1.5 py-0.5 font-semibold text-[#641522]">
                        +{order.cafeItems.length} café
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <p>{order.customer.occasionDate}</p>
                  <p className="text-[#33201E]/60 capitalize">
                    {order.customer.requiredTime} · {order.customer.fulfillmentType}
                  </p>
                </td>
                <td className="px-4 py-3 font-extrabold text-[#8C1556]">
                  {formatINR(order.estimatedTotal)}
                </td>
                <td className="px-4 py-3">
                  <select
                    value={order.status}
                    onChange={(e) => {
                      updateOrderStatus(order.id, e.target.value as OrderStatus);
                      showToast(`Updated ${order.enquiryCode} status.`);
                    }}
                    className="rounded-lg border border-[#E8D8DF] bg-[#FFF7F9] px-2 py-1 text-xs font-semibold"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setActiveOrder(order)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E8D8DF] px-2.5 py-1.5 font-semibold hover:border-[#CC117B]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Slip
                    </button>
                    <a
                      href={buildWhatsAppUrl(
                        order.customer.phone,
                        `Hello ${order.customer.name}, regarding your ${settings.businessName} enquiry ${order.enquiryCode}...`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Contact customer on WhatsApp"
                      className="rounded-lg bg-[#287D4F] p-1.5 text-white"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Order Slip Modal */}
      {activeOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#33201E]/55 p-4 backdrop-blur-xs">
          <div className="max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="no-print mb-4 flex items-center justify-between border-b border-[#E8D8DF] pb-3">
              <h3 className="text-lg font-extrabold text-[#33201E]">
                Enquiry Details · {activeOrder.enquiryCode}
              </h3>
              <button type="button" onClick={() => setActiveOrder(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            {activeOrder.cake.customSpec?.referenceImageUrl && (
              <div className="no-print mb-4 flex items-center gap-4 rounded-xl border border-[#E8D8DF] bg-[#FFF7F9] p-3">
                <MediaImage
                  src={activeOrder.cake.customSpec.referenceImageUrl}
                  alt="Customer custom cake reference"
                  className="h-20 w-20 rounded-lg object-cover"
                />
                <p className="text-xs font-semibold text-[#8C1556]">
                  Customer Uploaded Reference Photograph
                </p>
              </div>
            )}
            <DigitalOrderSlip order={activeOrder} settings={settings} defaultView="owner" />
          </div>
        </div>
      )}
    </div>
  );
}
