import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Info, Lock, ShieldAlert } from 'lucide-react';
import { useBakeryStore } from '../../stores/useBakeryStore';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const adminSession = useBakeryStore((s) => s.adminSession);
  const loginDemoAdmin = useBakeryStore((s) => s.loginDemoAdmin);
  const settings = useBakeryStore((s) => s.settings);

  const [username, setUsername] = useState('demo-owner@bakeaholic');
  const [passcode, setPasscode] = useState('BAKE-DEMO-2026');
  const [error, setError] = useState('');

  if (adminSession.isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !passcode.trim()) {
      setError('Enter any demo username and passcode to enter the demonstration panel.');
      return;
    }
    loginDemoAdmin(username.trim());
    navigate('/admin', { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FFF7F9] px-4 py-12 text-[#33201E]">
      <div className="w-full max-w-md rounded-3xl border border-[#E8D8DF] bg-white p-7 shadow-lg sm:p-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8C1556] hover:text-[#CC117B]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Public Website
        </Link>

        <div className="mt-5 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F8DCE9] text-[#CC117B]">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#CC117B]">
              {settings.businessName}
            </p>
            <h1 className="text-xl font-extrabold text-[#33201E]">
              Business Admin Login (Demo)
            </h1>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#B7791F]/35 bg-[#FFF8EB] p-3.5 text-xs text-[#7B4F10]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-bold">Simulated Frontend Demonstration Auth</p>
            <p className="mt-0.5">
              Client-side demo login only — does not provide production security. Real
              authentication, Row Level Security, and server sessions will be connected via
              Supabase in the production phase.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <p className="rounded-xl bg-[#C53030]/10 px-3 py-2 text-xs font-semibold text-[#C53030]">
              {error}
            </p>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#8C1556]">
              Demo Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#E8D8DF] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#8C1556]">
              Demo Passcode
            </label>
            <input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#E8D8DF] px-3.5 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#CC117B] py-3 text-sm font-bold text-white transition hover:bg-[#8C1556]"
          >
            Enter Demo Admin Dashboard
          </button>
        </form>

        <div className="mt-5 flex items-center gap-2 rounded-xl bg-[#FFF7F9] px-3 py-2.5 text-[11px] text-[#33201E]/75">
          <Info className="h-4 w-4 shrink-0 text-[#CC117B]" />
          <span>Pre-filled demo credentials are ready — click Enter to explore all controls.</span>
        </div>
      </div>
    </div>
  );
}
