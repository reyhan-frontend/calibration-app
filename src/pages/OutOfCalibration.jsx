import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Printer,
  ShieldCheck,
  Wrench,
  Send,
  Plus,
} from 'lucide-react';
import { useCalibration } from '../context/CalibrationContext';

export default function OutOfCalibration({ role }) {
  const { tools, outOfCalibrations, addOutOfCalibration, updateOutOfCalibration } =
    useCalibration();

  // گزارش انتخاب‌شده برای نمایش در بخش جزئیات و گردش‌کار
  const [selectedReportId, setSelectedReportId] = useState(
    outOfCalibrations[0]?.id || null
  );
  const [showNewForm, setShowNewForm] = useState(false);

  // استیت فرم ثبت گزارش جدید توسط متقاضی
  const [newToolCode, setNewToolCode] = useState(tools[0]?.code || '');
  const [outDate, setOutDate] = useState('1405/09/25');
  const [applicantName, setApplicantName] = useState('مهندس علوی');
  const [applicantNote, setApplicantNote] = useState('');

  // استیت ثبت نظر واحد کالیبراسیون و تأیید سرپرست نت
  const [opinionInput, setOpinionInput] = useState('');
  const [supervisorNoteInput, setSupervisorNoteInput] = useState('');
  const [restoreCalibrated, setRestoreCalibrated] = useState(true);

  const activeReport =
    outOfCalibrations.find((r) => r.id === selectedReportId) ||
    outOfCalibrations[0] ||
    null;

  // تعیین شماره مرحله فعال برای نمایش Stepper
  const getStepNumber = (status) => {
    if (status === 'در انتظار نظر کالیبراسیون') return 2;
    if (status === 'در انتظار تأیید سرپرست') return 3;
    return 4; // هر ۳ مرحله تکمیل شده
  };

  const handleCreateReport = (e) => {
    e.preventDefault();
    const tool = tools.find((t) => t.code === newToolCode);
    if (!tool || !applicantNote.trim()) return;

    const repNo = `WR-405-${Math.floor(25 + Math.random() * 70)}`;
    const newReport = {
      id: repNo,
      reportNumber: repNo,
      date: outDate,
      outDate,
      toolCode: tool.code,
      toolName: tool.name,
      location: tool.location,
      applicantName,
      applicantNote,
      calibrationOpinion: '',
      status: 'در انتظار نظر کالیبراسیون',
      supervisorNote: '',
    };

    addOutOfCalibration(newReport);
    setSelectedReportId(repNo);
    setApplicantNote('');
    setShowNewForm(false);
  };

  const handleSaveOpinion = (e) => {
    e.preventDefault();
    if (!activeReport || !opinionInput.trim()) return;

    updateOutOfCalibration(activeReport.id, {
      toolCode: activeReport.toolCode,
      calibrationOpinion: opinionInput,
      status: 'در انتظار تأیید سرپرست',
    });
    setOpinionInput('');
  };

  const handleSupervisorApprove = () => {
    if (!activeReport) return;

    updateOutOfCalibration(
      activeReport.id,
      {
        toolCode: activeReport.toolCode,
        status: 'تأیید شده',
        supervisorNote:
          supervisorNoteInput.trim() ||
          (restoreCalibrated
            ? 'کالیبراسیون مجدد انجام و بازگشت به خط تولید تأیید شد.'
            : 'ابزار تا زمان کالیبراسیون مجدد در آزمایشگاه مرجع قرنطینه بماند.'),
      },
      restoreCalibrated ? 'کالیبره شده' : 'خارج از کالیبره'
    );
    setSupervisorNoteInput('');
  };

  const activeStep = activeReport ? getStepNumber(activeReport.status) : 1;

  return (
    <div className="space-y-6">
      {/* سربرگ صفحه */}
      <div className="no-print p-5 rounded-2xl border border-slate-200 dark:border-purple-500/20 bg-white dark:bg-[#171326]/90 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold">اعلام خروج از کالیبره</h3>
              <span className="px-3 py-0.5 text-xs font-mono rounded-full bg-violet-500/15 text-violet-600 dark:text-violet-300">
                TC-F2300
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              گردش‌کار ثبت گزارش متقاضی، بررسی کارشناسی واحد کالیبراسیون و تأیید سرپرست نت
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowNewForm((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-600/25 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{showNewForm ? 'بستن فرم جدید' : 'ثبت اعلام خروج جدید'}</span>
        </button>
      </div>

      {/* فرم ثبت اعلام خروج جدید (قابل ثبت توسط همه نقش‌ها) */}
      {showNewForm && (
        <form
          onSubmit={handleCreateReport}
          className="no-print p-5 sm:p-6 rounded-2xl border border-violet-500/30 bg-white dark:bg-[#171326] shadow-md space-y-4 text-xs sm:text-sm"
        >
          <h4 className="font-bold text-base">ثبت فرم جدید اعلام خروج از کالیبره (مرحله ۱)</h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                انتخاب ابزار اندازه‌گیری *
              </label>
              <select
                value={newToolCode}
                onChange={(e) => setNewToolCode(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#1f1a33] border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500"
              >
                {tools.map((t) => (
                  <option key={t.code} value={t.code}>
                    {t.code} — {t.name} ({t.location})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                تاریخ خروج از کالیبره
              </label>
              <input
                type="text"
                value={outDate}
                onChange={(e) => setOutDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                نام و سمت متقاضی
              </label>
              <input
                type="text"
                value={applicantName}
                onChange={(e) => setApplicantName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
              ملاحظات و شرح مشاهده خروج از کالیبره *
            </label>
            <textarea
              rows={3}
              required
              placeholder="شرح دقیق خطا، ضربه، نوسان یا عدم تطابق ابزار را بنویسید..."
              value={applicantNote}
              onChange={(e) => setApplicantNote(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-medium bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>ارسال به سرپرست نت و واحد کالیبراسیون</span>
            </button>
          </div>
        </form>
      )}

      {/* نمایش جزئیات گزارش فعال و گردش‌کار ۳ مرحله‌ای */}
      {activeReport && (
        <>
          {/* نوار پیشرفت ۳ مرحله‌ای (Stepper) */}
          <div className="no-print p-5 rounded-2xl border border-slate-200 dark:border-purple-500/20 bg-white dark:bg-[#171326]/90 shadow-xs">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* مرحله ۱ */}
              <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25">
                <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="text-xs">
                  <p className="font-bold text-emerald-700 dark:text-emerald-300">
                    ۱. ثبت توسط متقاضی
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                    تکمیل شده — {activeReport.date}
                  </p>
                </div>
              </div>

              {/* مرحله ۲ */}
              <div
                className={`flex items-center gap-3 p-3 rounded-xl border ${
                  activeStep > 2
                    ? 'bg-emerald-500/10 border-emerald-500/25'
                    : 'bg-violet-500/10 border-violet-500/30'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold text-xs ${
                    activeStep > 2
                      ? 'bg-emerald-500 text-white'
                      : 'bg-violet-600 text-white'
                  }`}
                >
                  {activeStep > 2 ? <CheckCircle2 className="w-5 h-5" /> : '۲'}
                </div>
                <div className="text-xs">
                  <p className="font-bold">۲. اعلام نظر واحد کالیبراسیون</p>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                    {activeStep > 2 ? 'نظر فنی ثبت شد' : 'در انتظار بررسی کارشناس'}
                  </p>
                </div>
              </div>

              {/* مرحله ۳ */}
              <div
                className={`flex items-center gap-3 p-3 rounded-xl border ${
                  activeStep === 4
                    ? 'bg-emerald-500/10 border-emerald-500/25'
                    : activeStep === 3
                    ? 'bg-violet-500/10 border-violet-500/30'
                    : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 opacity-60'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold text-xs ${
                    activeStep === 4
                      ? 'bg-emerald-500 text-white'
                      : activeStep === 3
                      ? 'bg-violet-600 text-white'
                      : 'bg-slate-300 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {activeStep === 4 ? <CheckCircle2 className="w-5 h-5" /> : '۳'}
                </div>
                <div className="text-xs">
                  <p className="font-bold">۳. تأیید نهایی سرپرست نت</p>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                    {activeStep === 4
                      ? 'تأیید و امضا شد'
                      : activeStep === 3
                      ? 'آماده تأیید سرپرست'
                      : 'منتظر مرحله قبل'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* کارت رسمی فرم TC-F2300 */}
          <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-purple-500/20 bg-white dark:bg-[#171326]/90 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-white/10">
              <h4 className="font-bold text-base">
                فرم اعلام خروج از کالیبره (TC-F2300) — شماره گزارش:{' '}
                <span className="font-mono text-violet-600 dark:text-violet-300">
                  {activeReport.reportNumber}
                </span>
              </h4>
              <button
                onClick={() => window.print()}
                className="no-print inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium border border-slate-200 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>چاپ فرم (PDF)</span>
              </button>
            </div>

            {/* مشخصات ابزار و متن رسمی فرم */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/5 text-xs">
              <div>
                <span className="text-slate-400 block">نام ابزار اندازه‌گیری</span>
                <span className="font-bold mt-1 block">{activeReport.toolName}</span>
              </div>
              <div>
                <span className="text-slate-400 block">کد ابزار</span>
                <span className="font-mono font-bold text-violet-500 mt-1 block">
                  {activeReport.toolCode}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">محل نصب</span>
                <span className="font-semibold mt-1 block">{activeReport.location}</span>
              </div>
              <div>
                <span className="text-slate-400 block">تاریخ خروج از کالیبره</span>
                <span className="font-semibold mt-1 block">{activeReport.outDate}</span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <strong>سرپرست محترم نگهداری و تعمیرات:</strong> ابزار اندازه‌گیری فوق در تاریخ{' '}
              <span className="font-semibold">{activeReport.outDate}</span> از کالیبره خارج شده است؛
              خواهشمند است نسبت به بررسی و کالیبراسیون مجدد دستگاه در صورت لازم اقدام فرمایید.
            </p>

            {/* بخش ۱: ملاحظات متقاضی */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 space-y-1.5 text-xs sm:text-sm">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>ملاحظات و شرح مشکل توسط متقاضی</span>
                <span>نام متقاضی: {activeReport.applicantName}</span>
              </div>
              <p className="leading-relaxed">{activeReport.applicantNote}</p>
            </div>

            {/* بخش ۲: اعلام نظر واحد کالیبراسیون */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 space-y-3 text-xs sm:text-sm">
              <div className="flex items-center gap-2 text-xs font-semibold text-violet-600 dark:text-violet-300">
                <Wrench className="w-4 h-4" />
                <span>اعلام نظر واحد کالیبراسیون</span>
              </div>

              {activeReport.calibrationOpinion ? (
                <p className="leading-relaxed">{activeReport.calibrationOpinion}</p>
              ) : role === 'inspector' || role === 'supervisor' ? (
                <form onSubmit={handleSaveOpinion} className="no-print space-y-3">
                  <textarea
                    rows={2}
                    required
                    placeholder="نتیجه بررسی فنی، میزان خطای اندازه‌گیری و نیاز به کالیبراسیون داخلی یا مرجع را وارد کنید..."
                    value={opinionInput}
                    onChange={(e) => setOpinionInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#171326] border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500 text-xs sm:text-sm"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl text-xs font-medium bg-violet-600 hover:bg-violet-700 text-white cursor-pointer"
                  >
                    ثبت نظر فنی و ارسال جهت تأیید سرپرست نت
                  </button>
                </form>
              ) : (
                <p className="text-xs text-slate-400">
                  در انتظار ثبت نظر فنی توسط کارشناس واحد کالیبراسیون...
                </p>
              )}
            </div>

            {/* بخش ۳: توضیحات و تأیید سرپرست نت */}
            {activeReport.status === 'تأیید شده' ? (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <div>
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 block">
                    توضیحات سرپرست نگهداری و تعمیرات:
                  </span>
                  <p className="mt-1">{activeReport.supervisorNote}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>تأیید و امضای سرپرست نت</span>
                </span>
              </div>
            ) : (
              activeReport.status === 'در انتظار تأیید سرپرست' && (
                <div className="no-print p-4 rounded-xl bg-violet-500/10 border border-violet-500/30 space-y-3 text-xs sm:text-sm">
                  <p className="font-semibold text-violet-700 dark:text-violet-300 text-xs">
                    بخش تأیید نهایی سرپرست نگهداری و تعمیرات
                  </p>

                  {role === 'supervisor' ? (
                    <>
                      <input
                        type="text"
                        placeholder="توضیحات یا دستور اقدام سرپرست نت (اختیاری)..."
                        value={supervisorNoteInput}
                        onChange={(e) => setSupervisorNoteInput(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#171326] border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            checked={restoreCalibrated}
                            onChange={(e) => setRestoreCalibrated(e.target.checked)}
                            className="accent-emerald-600"
                          />
                          <span>پس از تأیید، وضعیت ابزار به «کالیبره شده» تغییر کند</span>
                        </label>

                        <button
                          type="button"
                          onClick={handleSupervisorApprove}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/25 cursor-pointer"
                        >
                          <ShieldCheck className="w-4 h-4" />
                          <span>تأیید و امضای سرپرست نت</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-amber-600 dark:text-amber-300">
                      این گزارش در مرحله نهایی است؛ برای زدن دکمه تأیید، نقش بالای صفحه را روی «سرپرست نت» بگذارید.
                    </p>
                  )}
                </div>
              )
            )}
          </div>
        </>
      )}

      {/* جدول لیست گزارش‌های اخیر خروج از کالیبره */}
      <div className="no-print p-5 rounded-2xl border border-slate-200 dark:border-purple-500/20 bg-white dark:bg-[#171326]/90 shadow-xs space-y-3">
        <h4 className="font-bold text-sm">گزارش‌های اخیر خروج از کالیبره</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 text-xs">
                <th className="py-3 px-3">کد گزارش</th>
                <th className="py-3 px-3">نام و کد ابزار</th>
                <th className="py-3 px-3 hidden sm:table-cell">محل نصب</th>
                <th className="py-3 px-3 hidden md:table-cell">تاریخ اعلام</th>
                <th className="py-3 px-3 hidden lg:table-cell">متقاضی</th>
                <th className="py-3 px-3">وضعیت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {outOfCalibrations.map((rep) => {
                const isSelected = activeReport?.id === rep.id;
                return (
                  <tr
                    key={rep.id}
                    onClick={() => setSelectedReportId(rep.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-violet-600/10 dark:bg-violet-500/15'
                        : 'hover:bg-slate-50 dark:hover:bg-white/[0.03]'
                    }`}
                  >
                    <td className="py-3 px-3 font-mono font-bold text-violet-600 dark:text-violet-300">
                      {rep.reportNumber}
                    </td>
                    <td className="py-3 px-3 font-medium">
                      {rep.toolName} ({rep.toolCode})
                    </td>
                    <td className="py-3 px-3 text-slate-500 hidden sm:table-cell">{rep.location}</td>
                    <td className="py-3 px-3 text-slate-500 hidden md:table-cell">{rep.date}</td>
                    <td className="py-3 px-3 text-slate-500 hidden lg:table-cell">
                      {rep.applicantName}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium border ${
                          rep.status === 'تأیید شده'
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                            : rep.status === 'در انتظار تأیید سرپرست'
                            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30'
                            : 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30'
                        }`}
                      >
                        {rep.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}