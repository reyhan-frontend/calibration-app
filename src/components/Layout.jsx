import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardList,
  CalendarCheck,
  FlaskConical,
  AlertTriangle,
  Sun,
  Moon,
  Menu,
  X,
  UserCheck,
  Wrench,
  LogOut,
} from "lucide-react";

// این بخش را جایگزین آرایه navItems قبلی در Layout.jsx کن:
const navItems = [
  {
    to: "/",
    label: "داشبورد",
    icon: LayoutDashboard,
    roles: ["supervisor", "inspector", "applicant"],
  },
  {
    to: "/tools",
    label: "فهرست ابزارها",
    icon: ClipboardList,
    roles: ["supervisor", "inspector", "applicant"],
  },
  {
    to: "/inspections",
    label: "بازدید دوره‌ای",
    icon: CalendarCheck,
    roles: ["supervisor", "inspector"],
  },
  {
    to: "/lab-requests",
    label: "آزمایشگاه مرجع",
    icon: FlaskConical,
    roles: ["supervisor", "inspector"],
  },
  {
    to: "/out-of-calibration",
    label: "خروج از کالیبره",
    icon: AlertTriangle,
    roles: ["supervisor", "inspector", "applicant"],
  },
];

export default function Layout({
  children,
  isDark,
  toggleTheme,
  currentUser,
  onLogout,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const visibleNavItems = navItems.filter((item) =>
    item.roles.includes(currentUser.role),
  );
  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#0f0d1a] text-slate-800 dark:text-slate-100 transition-colors duration-200">
      {/* پس‌زمینه تیره موبایل هنگام باز بودن منو */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* منوی کناری (Sidebar) */}
      <aside
        className={`fixed lg:static inset-y-0 right-0 z-40 w-64 flex flex-col border-l border-slate-200 dark:border-purple-500/20 bg-white dark:bg-[#171326] transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"
        }`}
      >
        {/* لوگو و عنوان */}
        <div className="h-18 px-5 flex items-center justify-between border-b border-slate-200 dark:border-purple-500/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-600 flex items-center justify-center text-white shadow-lg shadow-violet-600/30">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-sm">سیستم مدیریت کیفیت</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                واحد کالیبراسیون
              </p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* لینک‌های منو */}
        <nav className="flex-1 p-4 space-y-1.5">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? "bg-violet-600/10 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300 border border-violet-500/30"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white"
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* پروفایل کاربر لاگین‌شده و دکمه خروج پایین منو */}
        <div className="p-4 border-t border-slate-200 dark:border-purple-500/20 space-y-2.5">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-100 dark:bg-white/5">
            <div className="w-9 h-9 rounded-full bg-violet-600/15 dark:bg-violet-500/25 text-violet-600 dark:text-violet-300 flex items-center justify-center shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div className="text-xs min-w-0">
              <p className="font-semibold text-slate-800 dark:text-white truncate">
                {currentUser.fullName}
              </p>
              <p className="text-violet-600 dark:text-violet-300 mt-0.5 truncate">
                {currentUser.roleLabel}
              </p>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>خروج از حساب کاربری</span>
          </button>
        </div>
      </aside>

      {/* بخش اصلی (هدر + محتوا) */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-18 px-4 lg:px-8 flex items-center justify-between border-b border-slate-200 dark:border-purple-500/20 bg-white/80 dark:bg-[#171326]/80 backdrop-blur-md sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="font-bold text-base sm:text-lg">
                سیستم مدیریت کالیبراسیون
              </h2>
              <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400">
                داشبورد مدیریتی و نظارت بر تجهیزات اندازه‌گیری
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* نمایش سمت کاربر فعال بدون امکان تغییر دستی */}
            <div className="hidden md:flex items-center gap-2 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-purple-500/25 rounded-xl px-3.5 py-2 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-slate-500 dark:text-slate-400">
                کد پرسنلی:
              </span>
              <span className="font-mono font-bold text-violet-600 dark:text-violet-300">
                {currentUser.username}
              </span>
            </div>

            {/* دکمه تغییر تم روز و شب */}
            <button
              onClick={toggleTheme}
              title={isDark ? "تغییر به حالت روز" : "تغییر به حالت شب"}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-purple-500/25 bg-slate-100 dark:bg-white/5 hover:bg-violet-500/10 text-slate-700 dark:text-amber-300 transition-colors cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>

            {/* دکمه خروج سریع در هدر */}
            <button
              onClick={onLogout}
              title="خروج از حساب"
              className="p-2.5 rounded-xl border border-rose-500/25 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 transition-colors cursor-pointer"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* محتوای صفحات */}
        <main className="flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
