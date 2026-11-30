import { CheckCircle2, X } from 'lucide-react';
import { useBakeryStore } from '../../stores/useBakeryStore';

export function ToastBanner() {
  const toastMessage = useBakeryStore((s) => s.toastMessage);
  const clearToast = useBakeryStore((s) => s.clearToast);

  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center justify-between gap-3 rounded-lg border border-[#E8D8DF] bg-[#33201E] px-4 py-3 text-sm font-medium text-white shadow-xl"
    >
      <div className="flex items-center gap-2.5">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FFCA00]" aria-hidden="true" />
        <span>{toastMessage}</span>
      </div>
      <button
        type="button"
        onClick={clearToast}
        aria-label="Dismiss notification"
        className="rounded p-1 text-white/75 hover:bg-white/10 hover:text-white"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
