import { useMemo, useState } from 'react';
import { Check, Edit3, Sparkles, Trash2, X } from 'lucide-react';
import { useBakeryStore } from '../../stores/useBakeryStore';
import { formatShortDate } from '../../utils/format';
import type { BakeWallSubmission } from '../../types/domain';
import { MediaImage } from '../../components/common/MediaImage';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

export function AdminBakeWallPage() {
  const submissions = useBakeryStore((s) => s.bakeWall);
  const moderateBakeWall = useBakeryStore((s) => s.moderateBakeWall);
  const updateBakeWallItem = useBakeryStore((s) => s.updateBakeWallItem);
  const deleteBakeWallItem = useBakeryStore((s) => s.deleteBakeWallItem);
  const showToast = useBakeryStore((s) => s.showToast);

  const [tab, setTab] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [editing, setEditing] = useState<BakeWallSubmission | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BakeWallSubmission | null>(null);

  const filtered = useMemo(() => {
    if (tab === 'all') return submissions;
    return submissions.filter((s) => s.status === tab);
  }, [submissions, tab]);

  const pendingCount = submissions.filter((s) => s.status === 'pending').length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8D8DF] bg-white p-4">
        <div className="flex flex-wrap gap-2">
          {(['all', 'pending', 'approved', 'rejected'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setTab(status)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold capitalize transition ${
                tab === status
                  ? 'bg-[#CC117B] text-white'
                  : 'border border-[#E8D8DF] bg-[#FFF7F9] text-[#33201E]'
              }`}
            >
              {status}
              {status === 'pending' && pendingCount > 0 ? ` (${pendingCount})` : ''}
            </button>
          ))}
        </div>
        <p className="text-xs text-[#33201E]/65">
          Only <strong>Approved</strong> submissions appear publicly on the Bake Wall.
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E8D8DF] bg-white p-10 text-center text-sm text-[#33201E]/70">
          No Bake Wall entries in this filter.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E8D8DF] bg-white p-4"
            >
              <div>
                <div className="relative overflow-hidden rounded-xl">
                  <MediaImage
                    src={item.image}
                    alt={item.caption}
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <span
                    className={`absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      item.status === 'approved'
                        ? 'bg-[#287D4F] text-white'
                        : item.status === 'rejected'
                          ? 'bg-[#C53030] text-white'
                          : 'bg-[#B7791F] text-white'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#8C1556]">{item.occasion}</span>
                    <span className="text-[#33201E]/55">
                      {formatShortDate(item.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 font-bold text-[#33201E]">{item.customerName}</p>
                  <p className="mt-1 text-xs text-[#33201E]/75">“{item.caption}”</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E8D8DF] pt-3">
                <div className="flex gap-1.5">
                  {item.status !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => {
                        moderateBakeWall(item.id, 'approved');
                        showToast(`Approved ${item.customerName}'s memory.`);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#287D4F] px-2.5 py-1.5 text-[11px] font-bold text-white"
                    >
                      <Check className="h-3 w-3" />
                      Approve
                    </button>
                  )}
                  {item.status !== 'rejected' && (
                    <button
                      type="button"
                      onClick={() => {
                        moderateBakeWall(item.id, 'rejected');
                        showToast(`Rejected ${item.customerName}'s submission.`);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#C53030]/40 px-2.5 py-1.5 text-[11px] font-bold text-[#C53030]"
                    >
                      <X className="h-3 w-3" />
                      Reject
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      updateBakeWallItem(item.id, { featured: !item.featured })
                    }
                    title="Toggle featured memory"
                    className={`rounded-lg border p-1.5 ${
                      item.featured
                        ? 'border-[#CC117B] bg-[#F8DCE9] text-[#CC117B]'
                        : 'border-[#E8D8DF] text-[#33201E]/60'
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(item)}
                    title="Edit display details"
                    className="rounded-lg border border-[#E8D8DF] p-1.5"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    title="Remove entry"
                    className="rounded-lg border border-[#E8D8DF] p-1.5 text-[#C53030]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#33201E]/50 p-4">
          <div className="w-full max-w-md space-y-3 rounded-2xl bg-white p-6">
            <h3 className="text-base font-extrabold">Edit Bake Wall Entry</h3>
            <input
              type="text"
              value={editing.customerName}
              onChange={(e) => setEditing({ ...editing, customerName: e.target.value })}
              className="w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={editing.occasion}
              onChange={(e) => setEditing({ ...editing, occasion: e.target.value })}
              className="w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
            <textarea
              rows={3}
              value={editing.caption}
              onChange={(e) => setEditing({ ...editing, caption: e.target.value })}
              className="w-full rounded-lg border border-[#E8D8DF] px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg border px-4 py-2 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  updateBakeWallItem(editing.id, editing);
                  setEditing(null);
                  showToast('Bake Wall display details updated.');
                }}
                className="rounded-lg bg-[#CC117B] px-4 py-2 text-xs font-bold text-white"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Bake Wall Memory?"
        message={`Permanently remove "${deleteTarget?.customerName}" from Bake Wall records?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteBakeWallItem(deleteTarget.id);
            showToast('Bake Wall submission removed.');
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
}
