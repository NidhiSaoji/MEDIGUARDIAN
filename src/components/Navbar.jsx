import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  BellOff,
  BellRing,
  Clock,
  LogIn,
  LogOut,
  Menu,
  ShieldPlus,
  Stethoscope,
  UserRound,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useMediGuardian } from '../context/MediGuardianContext';

export default function Navbar() {
  const {
    currentUser,
    currentTime,
    soundEnabled,
    notificationPermission,
    toggleSound,
    enableNotifications,
    triggerTestReminder,
    logout,
  } = useMediGuardian();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { path: '/owner', label: 'Owner Dashboard', icon: Stethoscope },
    { path: '/user', label: 'Patient Dashboard', icon: UserRound },
    { path: '/login', label: 'Login', icon: LogIn },
  ];

  const formattedClock = currentTime.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-sky-100 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to={
            currentUser?.role === 'user'
              ? '/user'
              : currentUser?.role === 'owner'
                ? '/owner'
                : '/login'
          }
          className="flex shrink-0 items-center gap-2.5"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-sky-600 text-white shadow-sm">
            <ShieldPlus className="h-5 w-5" />
          </div>
          <div>
            <span className="block font-display text-lg font-extrabold tracking-tight text-slate-900">
              MEDI<span className="text-teal-600">GUARDIAN</span>
            </span>
            <span className="block text-[11px] font-medium text-sky-700">
              Smart Medicine Box
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav
          className="hidden items-center gap-1 lg:flex"
          aria-label="Main navigation"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-200'
                    : 'text-slate-600 hover:bg-sky-50 hover:text-sky-800'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Reminder Controls, Live Clock & User Session */}
        <div className="hidden shrink-0 items-center gap-2 md:flex">
          <span
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-sky-50 px-2.5 py-1.5 text-xs font-semibold tabular-nums text-sky-800 ring-1 ring-inset ring-sky-200"
            title="Live local time monitored for medicine reminders"
          >
            <Clock className="h-3.5 w-3.5 text-teal-600" />
            {formattedClock}
          </span>

          <button
            type="button"
            onClick={toggleSound}
            title={soundEnabled ? 'Mute reminder chime' : 'Enable reminder chime'}
            className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold ring-1 ring-inset transition ${
              soundEnabled
                ? 'bg-teal-50 text-teal-700 ring-teal-200 hover:bg-teal-100'
                : 'bg-slate-50 text-slate-500 ring-slate-200 hover:bg-slate-100'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
            <span className="hidden xl:inline">
              {soundEnabled ? 'Sound On' : 'Muted'}
            </span>
          </button>

          {notificationPermission !== 'unsupported' && (
            <button
              type="button"
              onClick={enableNotifications}
              title={
                notificationPermission === 'granted'
                  ? 'Browser notifications enabled'
                  : notificationPermission === 'denied'
                    ? 'Notifications blocked in browser settings'
                    : 'Enable browser reminder notifications'
              }
              className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold ring-1 ring-inset transition ${
                notificationPermission === 'granted'
                  ? 'bg-teal-50 text-teal-700 ring-teal-200'
                  : notificationPermission === 'denied'
                    ? 'bg-rose-50 text-rose-700 ring-rose-200'
                    : 'bg-sky-50 text-sky-800 ring-sky-200 hover:bg-sky-100'
              }`}
            >
              {notificationPermission === 'denied' ? (
                <BellOff className="h-3.5 w-3.5" />
              ) : (
                <Bell className="h-3.5 w-3.5" />
              )}
              <span className="hidden xl:inline">
                {notificationPermission === 'granted'
                  ? 'Alerts On'
                  : notificationPermission === 'denied'
                    ? 'Blocked'
                    : 'Enable Alerts'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={triggerTestReminder}
            title="Preview scheduled medicine reminder alert"
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-teal-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-teal-700 transition hover:bg-teal-50"
          >
            <BellRing className="h-3.5 w-3.5" />
            Test Alert
          </button>

          {currentUser && (
            <div className="flex shrink-0 items-center gap-2 border-l border-sky-100 pl-2">
              <span className="hidden max-w-[130px] truncate text-xs font-semibold text-slate-700 2xl:inline">
                {currentUser.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-sky-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-sky-50 hover:text-teal-700"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg border border-sky-200 p-2 text-slate-600 hover:bg-sky-50 lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation panel */}
      {mobileOpen && (
        <div className="border-t border-sky-100 bg-white px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-200'
                      : 'text-slate-700 hover:bg-sky-50'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}

            <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-sky-100 pt-2.5">
              <span className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1.5 text-xs font-semibold tabular-nums text-sky-800">
                <Clock className="h-3.5 w-3.5 text-teal-600" />
                {formattedClock}
              </span>
              <button
                type="button"
                onClick={toggleSound}
                className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
              >
                {soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5 text-teal-600" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" />
                )}
                {soundEnabled ? 'Sound On' : 'Muted'}
              </button>
              {notificationPermission !== 'unsupported' && (
                <button
                  type="button"
                  onClick={enableNotifications}
                  className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-sky-800"
                >
                  <Bell className="h-3.5 w-3.5 text-teal-600" />
                  {notificationPermission === 'granted'
                    ? 'Alerts On'
                    : 'Enable Alerts'}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  triggerTestReminder();
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1.5 text-xs font-semibold text-white"
              >
                <BellRing className="h-3.5 w-3.5" />
                Test Alert
              </button>
            </div>

            {currentUser && (
              <div className="mt-2 flex items-center justify-between border-t border-sky-100 pt-2.5">
                <span className="truncate text-xs font-semibold text-slate-700">
                  Signed in: {currentUser.name}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-100"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
