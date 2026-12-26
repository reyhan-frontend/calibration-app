import { Link } from 'react-router-dom';
import {
  Wrench,
  CheckCircle2,
  Clock,
  AlertOctagon,
  ArrowUpLeft,
  RotateCcw,
  ShieldCheck,
  ClipboardCheck,
  AlertTriangle,
} from 'lucide-react';
import { useCalibration } from '../context/CalibrationContext';

export default function Dashboard({ currentUser }) {
  const { tools, stats, outOfCalibrations, inspections, resetDemoData } = useCalibration();
  const role = currentUser?.role || 'supervisor';

  // محاسبه کارتابل اختصاصی هر نقش
  const pendingSupervisorApprovals =
    outOfCalibrations.filter((r) => r.status === 'در انتظار تأیید سرپرست').length +
    inspections.filter((i) => !i.approvedBySupervisor).length;

  const pendingInspectorOpinions = outOfCalibrations.filter(
    (r) => r.status === 'در انتظار نظر کالیبراسیون'
  ).length;

  const externalCalTools = tools.filter(
    (t) => t.calibrationType === 'خارجی' && t.status !== 'کالیبره شده'
  ).length;

  // درصدها برای نمودار مدیریتی
  const totalSafe = stats.total || 1;
  const calPct = Math.round((stats.calibrated / totalSafe) * 100);
  const duePct = Math.round((stats.needsInspection / totalSafe) * 100);
  const outPct = Math.max(0, 100 - calPct - duePct);

  const priorityTools = [...tools].sort((a, b) => {
    const order = { 'خارج از کالیبره': 1, 'نیاز به بازدید': 2, 'کالیبره شده': 3 };
    return (order[a.status] || 4) - (order[b.status] || 4);
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'کالیبره شده':
        return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30';
      case 'نیاز به بازدید':
        return 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30';
      case 'خارج از کالیبره':
        return 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30';
      default:
        return 'bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-500/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* سربرگ متناسب با نقش کاربر */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold">
            {role === 'supervisor' && 'داشبورد مدیریتی و کارتابل تأیید سرپرست نت'}
            {role === 'inspector' && 'میز کار اجرایی واحد کالیبراسیون'}
            {role === 'applicant' && 'وضعیت تجهیزات اندازه‌گیری و اعلام خرابی خط تولید'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            خوش آمدید {currentUser.fullName} — {currentUser.roleLabel}
          </p>
        </div>

        {/* دکمه بازنشانی فقط برای مدیر و کارشناس */}
        {role !== 'applicant' && (
          <button
            onClick={resetDemoData}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-purple-500/25 bg-white dark:bg-[#171326] hover:bg-slate-100 dark:hover:bg-white/5 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>بازنشانی داده‌های نمونه</span>
          </button>
        )}
      </div>

      {/* باکس اقدام فوری اختصاصی هر نقش (وجه تمایز اصلی داشبوردها) */}
      {role === 'supervisor' && (
        <div className="p-5 rounded-2xl border border-violet-500/30 bg-violet-600/10 dark:bg-violet-500/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-violet-600 text-white flex items-center justify-center shrink-0 shadow-lg shadow-violet-600/30">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm sm:text-base">
                کارتابل امضا و تأیید نهایی: {pendingSupervisorApprovals} مورد در انتظار بررسی شما
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                شامل گزارش‌های خروج از کالیبره (TC-F2300) و بازدیدهای دوره‌ای (TC-F1900) تکمیل‌شده توسط کارشناس
              </p>
            </div>
          </div>
          <Link
            to="/out-of-calibration"
            className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-violet-600 hover:bg-violet-700 text-white transition-colors"
          >
            مشاهده و امضای گزارش‌ها
          </Link>
        </div>
      )}

      {role === 'inspector' && (
        <div className="p-5 rounded-2xl border border-amber-500/30 bg-amber-500/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-amber-500/30">
              <ClipboardCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm sm:text-base">
                اقدامات فنی امروز: {pendingInspectorOpinions} اعلام خروج منتظر نظر فنی |{' '}
                {stats.needsInspection} ابزار در سررسید بازدید
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                همچنین {externalCalTools} ابزار دارای کالیبراسیون خارجی نیازمند صدور درخواست آزمایشگاه مرجع است
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/inspections"
              className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-white transition-colors"
            >
              ثبت بازدید ۳ ماهه
            </Link>
            <Link
              to="/lab-requests"
              className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white dark:bg-[#171326] border border-slate-200 dark:border-white/15 hover:bg-slate-100 transition-colors"
            >
              ارسال به آزمایشگاه
            </Link>
          </div>
        </div>
      )}

      {role === 'applicant' && (
        <div className="p-5 rounded-2xl border border-rose-500/30 bg-rose-500/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-lg shadow-rose-600/30">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm sm:text-base">
                ملاحظه مهم اپراتور: استفاده از {stats.outOfCalibration} ابزار «خارج از کالیبره» در خط تولید ممنوع است
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                در صورت مشاهده ضربه، نوسان عقربه یا خطای اندازه‌گیری، بلافاصله فرم خروج از کالیبره را ثبت کنید
              </p>
            </div>
          </div>
          <Link
            to="/out-of-calibration"
            className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white transition-colors"
          >
            ثبت اعلام خروج از کالیبره (TC-F2300)
          </Link>
        </div>
      )}

      {/* کارت‌های آماری (برای اپراتور ۳ کارت ساده وضعیت، برای مدیر و کارشناس ۴ کارت کامل) */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 ${
          role === 'applicant' ? 'lg:grid-cols-3' : 'xl:grid-cols-4'
        } gap-4`}
      >
        {role !== 'applicant' && (
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-purple-500/20 bg-white dark:bg-[#171326]/90 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">کل ابزارها</span>
              <div className="w-10 h-10 rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-300 flex items-center justify-center">
                <Wrench className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl font-bold mt-3">{stats.total} دستگاه</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">ثبت‌شده در فهرست (TC-F2000)</p>
          </div>
        )}

        <div className="p-5 rounded-2xl border border-slate-200 dark:border-emerald-500/20 bg-white dark:bg-[#171326]/90 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {role === 'applicant' ? 'مجاز به استفاده در خط' : 'کالیبره شده'}
            </span>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold mt-3 text-emerald-600 dark:text-emerald-400">
            {stats.calibrated} دستگاه
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">دارای برچسب معتبر و سالم</p>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 dark:border-amber-500/20 bg-white dark:bg-[#171326]/90 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">نیاز به بازدید</span>
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold mt-3 text-amber-600 dark:text-amber-400">
            {stats.needsInspection} دستگاه
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">نزدیک به سررسید کنترل دوره‌ای</p>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 dark:border-rose-500/20 bg-white dark:bg-[#171326]/90 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {role === 'applicant' ? 'غیرمجاز / خارج از کالیبره' : 'خارج از کالیبره'}
            </span>
            <div className="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <AlertOctagon className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold mt-3 text-rose-600 dark:text-rose-400">
            {stats.outOfCalibration} دستگاه
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">خارج از مدار و نیازمند کالیبراسیون</p>
        </div>
      </div>

      {/* بخش پایین: نمودار مدیریتی (فقط برای سرپرست و کارشناس) + جدول وضعیت ابزارها */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {role !== 'applicant' && (
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-purple-500/20 bg-white dark:bg-[#171326]/90 shadow-xs">
            <h4 className="font-bold text-sm mb-4">توزیع وضعیت کالیبراسیون</h4>

            <div className="relative w-44 h-44 mx-auto my-2 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  className="stroke-slate-100 dark:stroke-white/5"
                  strokeWidth="4"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="4"
                  strokeDasharray={`${(calPct * 88) / 100} 88`}
                  strokeDashoffset="0"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="4"
                  strokeDasharray={`${(duePct * 88) / 100} 88`}
                  strokeDashoffset={`-${(calPct * 88) / 100}`}
                />
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  stroke="#f43f5e"
                  strokeWidth="4"
                  strokeDasharray={`${(outPct * 88) / 100} 88`}
                  strokeDashoffset={`-${((calPct + duePct) * 88) / 100}`}
                />
              </svg>
              <div className="absolute text-center">
                <span className="block text-2xl font-bold">{stats.total}</span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">ابزار ثبت‌شده</span>
              </div>
            </div>

            <div className="space-y-2.5 mt-5 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  کالیبره شده
                </span>
                <span className="font-bold">{calPct}٪</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  نیاز به بازدید
                </span>
                <span className="font-bold">{duePct}٪</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  خارج از کالیبره
                </span>
                <span className="font-bold">{outPct}٪</span>
              </div>
            </div>
          </div>
        )}

        {/* جدول وضعیت ابزارها (برای اپراتور تمام عرض می‌شود) */}
        <div
          className={`${
            role === 'applicant' ? 'lg:col-span-3' : 'lg:col-span-2'
          } p-5 rounded-2xl border border-slate-200 dark:border-purple-500/20 bg-white dark:bg-[#171326]/90 shadow-xs flex flex-col`}
        >
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-bold text-sm">
              {role === 'applicant'
                ? 'وضعیت سلامت ابزارهای اندازه‌گیری واحدها'
                : 'آخرین وضعیت و هشدارهای ابزارها'}
            </h4>
            <Link
              to="/tools"
              className="text-xs text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-1"
            >
              <span>مشاهده فهرست کامل و شناسنامه</span>
              <ArrowUpLeft className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 text-xs">
                  <th className="py-3 px-3 font-medium">کد وسیله</th>
                  <th className="py-3 px-3 font-medium">نام وسیله</th>
                  <th className="py-3 px-3 font-medium hidden sm:table-cell">محل نصب</th>
                  <th className="py-3 px-3 font-medium">وضعیت</th>
                  <th className="py-3 px-3 font-medium">اقدام مجاز</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {priorityTools.map((tool) => (
                  <tr
                    key={tool.code}
                    className="hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors"
                  >
                    <td className="py-3.5 px-3 font-mono font-semibold text-violet-600 dark:text-violet-300">
                      {tool.code}
                    </td>
                    <td className="py-3.5 px-3 font-medium">{tool.name}</td>
                    <td className="py-3.5 px-3 text-slate-500 dark:text-slate-400 hidden sm:table-cell">
                      {tool.location}
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusBadge(
                          tool.status
                        )}`}
                      >
                        {tool.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      {role === 'applicant' ? (
                        <Link
                          to="/out-of-calibration"
                          className="inline-block px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-500/15 text-rose-600 dark:text-rose-300 hover:bg-rose-500/25 transition-colors"
                        >
                          گزارش خرابی
                        </Link>
                      ) : tool.status === 'خارج از کالیبره' ? (
                        <Link
                          to="/out-of-calibration"
                          className="inline-block px-3 py-1.5 rounded-lg text-xs font-medium bg-violet-600 hover:bg-violet-700 text-white transition-colors"
                        >
                          {role === 'supervisor' ? 'بررسی و تأیید' : 'ثبت نظر فنی'}
                        </Link>
                      ) : tool.status === 'نیاز به بازدید' ? (
                        <Link
                          to="/inspections"
                          className="inline-block px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-500/20 text-amber-600 dark:text-amber-300 hover:bg-amber-500/30 transition-colors"
                        >
                          {role === 'supervisor' ? 'بررسی بازدید' : 'ثبت بازدید'}
                        </Link>
                      ) : (
                        <Link
                          to="/tools"
                          className="inline-block px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
                        >
                          شناسنامه
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}