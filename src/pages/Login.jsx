import { useState } from 'react';
import {
  Wrench,
  User,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  Sun,
  Moon,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import { mockUsers } from '../data/mockData';

export default function Login({ onLogin, isDark, toggleTheme }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const matchedUser = mockUsers.find(
      (u) => u.username === username.trim() && u.password === password
    );

    if (!matchedUser) {
      setError('کد پرسنلی یا رمز عبور اشتباه است.');
      return;
    }

    onLogin(matchedUser);
  };

  // پر کردن خودکار فرم با کلیک روی حساب‌های آزمایشی
  const fillDemoAccount = (user) => {
    setUsername(user.username);
    setPassword(user.password);
    setError('');
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 bg-slate-50 dark:bg-[#0f0d1a] text-slate-800 dark:text-slate-100 relative transition-colors duration-200">
      {/* دکمه تغییر تم در گوشه بالا */}
      <button
        onClick={toggleTheme}
        title={isDark ? 'تغییر به حالت روز' : 'تغییر به حالت شب'}
        className="absolute top-5 left-5 p-2.5 rounded-xl border border-slate-200 dark:border-purple-500/25 bg-white dark:bg-[#171326] hover:bg-violet-500/10 text-slate-700 dark:text-amber-300 transition-colors cursor-pointer"
      >
        {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>

      <div className="w-full max-w-md space-y-6">
        {/* کارت اصلی لاگین */}
        <div className="p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-purple-500/25 bg-white dark:bg-[#171326]/95 shadow-xl space-y-6">
          {/* لوگو و عنوان سامانه */}
          <div className="text-center space-y-2">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-violet-600 flex items-center justify-center text-white shadow-lg shadow-violet-600/30">
              <Wrench className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-bold pt-1">سامانه مدیریت کالیبراسیون</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              سیستم مدیریت کیفیت — واحد نگهداری و تعمیرات کارخانه
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                کد پرسنلی / نام کاربری
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="مثلاً 1001"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pr-10 pl-3 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-purple-500/20 outline-none focus:border-violet-500 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                رمز عبور
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pr-10 pl-10 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-purple-500/20 outline-none focus:border-violet-500 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl text-sm font-semibold bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-600/25 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>ورود به پنل کاربری</span>
            </button>
          </form>
        </div>

        {/* راهنمای حساب‌های آزمایشی برای تست سریع */}
        <div className="p-4 rounded-2xl border border-slate-200 dark:border-purple-500/20 bg-white/80 dark:bg-[#171326]/70 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-violet-600 dark:text-violet-300">
            <ShieldCheck className="w-4 h-4" />
            <span>حساب‌های آزمایشی سامانه (کلیک برای تکمیل خودکار):</span>
          </div>

          <div className="space-y-1.5">
            {mockUsers.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => fillDemoAccount(u)}
                className="w-full p-2.5 rounded-xl text-right text-xs bg-slate-50 dark:bg-white/5 hover:bg-violet-500/10 border border-slate-200/70 dark:border-white/5 flex items-center justify-between transition-colors cursor-pointer"
              >
                <div>
                  <span className="font-semibold block">{u.fullName}</span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {u.roleLabel}
                  </span>
                </div>
                <span className="font-mono text-[11px] px-2.5 py-1 rounded-lg bg-violet-500/15 text-violet-600 dark:text-violet-300">
                  کد: {u.username} | رمز: {u.password}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}