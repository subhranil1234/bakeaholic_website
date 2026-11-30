import { useMemo, useState } from 'react';
import { MessageCircle, Phone, Search } from 'lucide-react';
import { useBakeryStore } from '../../stores/useBakeryStore';
import { buildWhatsAppUrl, formatINR, formatShortDate } from '../../utils/format';

export function AdminCustomersPage() {
  const orders = useBakeryStore((s) => s.orders);
  const getDerivedCustomers = useBakeryStore((s) => s.getDerivedCustomers);

  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const customers = useMemo(() => getDerivedCustomers(), [orders, getDerivedCustomers]);

  const filtered = useMemo(() => {
    if (!query.trim()) return customers;
    const q = query.trim().toLowerCase();
    return customers.filter((c) =>
      `${c.name} ${c.phone} ${c.email ?? ''}`.toLowerCase().includes(q)
    );
  }, [customers, query]);

  const selectedCustomer = customers.find((c) => c.id === selectedId) ?? filtered[0];
  const customerOrders = useMemo(() => {
    if (!selectedCustomer) return [];
    return orders.filter((o) => selectedCustomer.enquiryIds.includes(o.id));
  }, [selectedCustomer, orders]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8D8DF] bg-white p-4">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#33201E]/45" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search demo customers by name or phone..."
            className="w-full rounded-xl border border-[#E8D8DF] py-2 pr-3 pl-9 text-sm"
          />
        </div>
        <p className="text-xs text-[#33201E]/65">
          Derived automatically from submitted order enquiries (demo records only)
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-5">
          {filtered.map((cust) => (
            <button
              key={cust.id}
              type="button"
              onClick={() => setSelectedId(cust.id)}
              className={`w-full rounded-2xl border p-4 text-left transition ${
                selectedCustomer?.id === cust.id
                  ? 'border-[#CC117B] bg-white shadow-xs'
                  : 'border-[#E8D8DF] bg-white/80 hover:border-[#CC117B]/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <p className="font-bold text-[#33201E]">{cust.name}</p>
                <span className="rounded-full bg-[#F8DCE9] px-2.5 py-0.5 text-[10px] font-bold text-[#8C1556]">
                  {cust.totalEnquiries} enquiry
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#33201E]/70">{cust.phone}</p>
              <p className="mt-1 text-[11px] text-[#33201E]/55">
                Last activity: {formatShortDate(cust.lastEnquiryAt)}
              </p>
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-[#E8D8DF] bg-white p-5 lg:col-span-7">
          {selectedCustomer ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E8D8DF] pb-4">
                <div>
                  <h2 className="text-lg font-extrabold text-[#33201E]">
                    {selectedCustomer.name}
                  </h2>
                  <p className="text-xs text-[#33201E]/70">
                    {selectedCustomer.phone}
                    {selectedCustomer.email ? ` · ${selectedCustomer.email}` : ''}
                  </p>
                </div>
                <div className="flex gap-2">
                  <a
                    href={`tel:${selectedCustomer.phone}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E8D8DF] px-3 py-1.5 text-xs font-bold text-[#33201E]"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    Call
                  </a>
                  <a
                    href={buildWhatsAppUrl(
                      selectedCustomer.phone,
                      `Hello ${selectedCustomer.name} from Bakeaholic Bakery!`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#287D4F] px-3 py-1.5 text-xs font-bold text-white"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                  Previous Cake Requirements
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {selectedCustomer.preferredNotes.map((note) => (
                    <span
                      key={note}
                      className="rounded-full bg-[#FFF7F9] px-3 py-1 text-xs font-medium text-[#33201E]"
                    >
                      {note}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#8C1556]">
                  Enquiry History ({customerOrders.length})
                </p>
                <div className="mt-3 space-y-2.5">
                  {customerOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="flex items-center justify-between rounded-xl border border-[#E8D8DF] bg-[#FFF7F9]/60 p-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#33201E]">
                          {ord.enquiryCode} · {ord.cake.productName}
                        </p>
                        <p className="text-[#33201E]/65">
                          {ord.customer.occasionDate} · {ord.status.replace('_', ' ')}
                        </p>
                      </div>
                      <span className="font-extrabold text-[#8C1556]">
                        {formatINR(ord.estimatedTotal)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#33201E]/70">No customer records match your search.</p>
          )}
        </div>
      </div>
    </div>
  );
}
