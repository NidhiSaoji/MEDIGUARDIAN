import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Cpu,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldPlus,
  Stethoscope,
  UserRound,
} from 'lucide-react';
import { useMediGuardian } from '../context/MediGuardianContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useMediGuardian();

  const [selectedRole, setSelectedRole] = useState('owner');
  const [email, setEmail] = useState('caretaker@mediguardian.demo');
  const [password, setPassword] = useState('demo1234');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleRoleChange = (role) => {
    setSelectedRole(role);
    setError('');
    setEmail(
      role === 'owner'
        ? 'caretaker@mediguardian.demo'
        : 'patient@mediguardian.demo'
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.trim().length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }

    login({
      role: selectedRole,
      email: email.trim(),
      name:
        selectedRole === 'owner'
          ? 'Dr. Elena Carter (Caretaker)'
          : 'Arthur Pendelton (Patient)',
    });

    navigate(selectedRole === 'owner' ? '/owner' : '/user');
  };

  const handleQuickDemo = (role) => {
    login({
      role,
      email:
        role === 'owner'
          ? 'caretaker@mediguardian.demo'
          : 'patient@mediguardian.demo',
      name:
        role === 'owner'
          ? 'Dr. Elena Carter (Caretaker)'
          : 'Arthur Pendelton (Patient)',
    });
    navigate(role === 'owner' ? '/owner' : '/user');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-teal-50/70 px-4 py-8 sm:px-6 lg:flex lg:items-center lg:justify-center lg:px-8">
      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-3xl border border-sky-100 bg-white shadow-card lg:grid-cols-12">
        {/* Left healthcare info panel */}
        <div className="flex flex-col justify-between bg-gradient-to-br from-teal-600 via-teal-700 to-sky-700 p-8 text-white lg:col-span-5 lg:p-10">
          <div>
            <div className="inline-flex items-center gap-2.5 rounded-2xl bg-white/15 px-3.5 py-2 backdrop-blur-sm">
              <ShieldPlus className="h-6 w-6 text-teal-100" />
              <span className="font-display text-lg font-extrabold tracking-tight">
                MEDIGUARDIAN
              </span>
            </div>

            <h1 className="mt-8 font-display text-3xl font-extrabold leading-tight">
              Smart Medicine Box &amp; Automated Dispensing
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-sky-100">
              Manage daily medication schedules, inspect drawer-to-servo motor
              mappings, and track patient dispensing status from a unified
              healthcare portal.
            </p>
          </div>

          <div className="mt-8 space-y-3 border-t border-white/20 pt-6">
            <div className="flex items-center gap-3 text-xs text-sky-50">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15">
                <Stethoscope className="h-4 w-4" />
              </div>
              <span>
                <strong>Caretaker Portal:</strong> Configure doses, schedules &amp;
                6-drawer servo channels
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs text-sky-50">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15">
                <UserRound className="h-4 w-4" />
              </div>
              <span>
                <strong>Patient Portal:</strong> Clear dose timeline, drawer
                locator &amp; live status
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs text-sky-50">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15">
                <Cpu className="h-4 w-4" />
              </div>
              <span>
                <strong>Frontend Simulation:</strong> Powered by local dummy
                data (ESP32 &amp; Firebase ready)
              </span>
            </div>
          </div>
        </div>

        {/* Right login form */}
        <div className="p-6 sm:p-10 lg:col-span-7">
          <div className="mx-auto max-w-md">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 ring-1 ring-inset ring-sky-200">
              Role-Based Access
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold text-slate-900">
              Sign in to MediGuardian
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Choose your role to access the Owner or Patient dashboard.
            </p>

            {/* Role Toggle */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleRoleChange('owner')}
                className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition ${
                  selectedRole === 'owner'
                    ? 'border-teal-500 bg-teal-50/70 ring-2 ring-teal-500/20'
                    : 'border-sky-200 bg-white hover:bg-sky-50/60'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <Stethoscope
                    className={`h-5 w-5 ${
                      selectedRole === 'owner'
                        ? 'text-teal-600'
                        : 'text-slate-400'
                    }`}
                  />
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      selectedRole === 'owner' ? 'bg-teal-600' : 'bg-slate-200'
                    }`}
                  />
                </div>
                <span className="mt-2.5 text-sm font-bold text-slate-900">
                  Owner / Caretaker
                </span>
                <span className="text-xs text-slate-500">
                  Manage meds &amp; drawers
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleChange('user')}
                className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition ${
                  selectedRole === 'user'
                    ? 'border-teal-500 bg-teal-50/70 ring-2 ring-teal-500/20'
                    : 'border-sky-200 bg-white hover:bg-sky-50/60'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <UserRound
                    className={`h-5 w-5 ${
                      selectedRole === 'user'
                        ? 'text-teal-600'
                        : 'text-slate-400'
                    }`}
                  />
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      selectedRole === 'user' ? 'bg-teal-600' : 'bg-slate-200'
                    }`}
                  />
                </div>
                <span className="mt-2.5 text-sm font-bold text-slate-900">
                  User / Patient
                </span>
                <span className="text-xs text-slate-500">
                  View daily doses
                </span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700">
                  {error}
                </div>
              )}

              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                >
                  Email Address
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full rounded-xl border border-sky-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full rounded-xl border border-sky-200 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
              >
                Sign In as {selectedRole === 'owner' ? 'Owner / Caretaker' : 'Patient'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Quick Demo Access */}
            <div className="mt-6 border-t border-sky-100 pt-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Instant Demo Access
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleQuickDemo('owner')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 py-2.5 text-xs font-semibold text-sky-800 transition hover:bg-sky-100"
                >
                  <Stethoscope className="h-4 w-4 text-teal-600" />
                  Open Owner Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('user')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50/70 px-3.5 py-2.5 text-xs font-semibold text-teal-800 transition hover:bg-teal-100"
                >
                  <UserRound className="h-4 w-4 text-teal-600" />
                  Open Patient Dashboard
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
