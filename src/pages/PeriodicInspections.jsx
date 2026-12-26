import { useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  ShieldCheck,
  Printer,
  Plus,
  ClipboardCheck,
} from 'lucide-react';
import { useCalibration } from '../context/CalibrationContext';

export default function PeriodicInspections({ role }) {
  const { tools, inspections, addInspection, approveInspection } = useCalibration();

  // استخراج واحدهای منحصربه‌فرد از لیست ابزارها
  const departments = [...new Set(tools.map((t) => t.location))];

  const [selectedDept, setSelectedDept] = useState(departments[0] || '');
  const [visitDate, setVisitDate] = useState('1405/09/25');
  const [inspectorName, setInspectorName] = useState('مهندس رضایی');
  const [successMsg, setSuccessMsg] = useState('');

  // وضعیت چک‌لیست ابزارهای واحد انتخاب‌شده
  const deptTools = tools.filter((t) => t.location === selectedDept);

  const [checks, setChecks] = useState({});

  const getToolCheck = (tool) => {
    return (
      checks[tool.code] || {
        hasLabel: true,
        isHealthy: tool.status !== 'خارج از کالیبره',
        isCalibrated: tool.status === 'کالیبره شده',
        actionNote: '',
      }
    );
  };

  const updateToolCheck = (code, field, value, tool) => {
    const current = getToolCheck(tool);
    setChecks((prev) => ({
      ...prev,
      [code]: {
        ...current,
        [field]: value,
      },
    }));
  };

  const canCreate = role === 'inspector' || role === 'supervisor';
  const canApprove = role === 'supervisor';

  const handleSubmitReport = (e) => {
    e.preventDefault();
    if (!selectedDept || deptTools.length === 0) return;

    const reportItems = deptTools.map((tool) => {
      const state = getToolCheck(tool);
      return {
        toolCode: tool.code,
        toolName: tool.name,
        calibrationDate: tool.lastCalibrationDate,
        hasLabel: state.hasLabel,
        isHealthy: state.isHealthy,
        isCalibrated: state.isCalibrated,
        actionNote: state.actionNote || (state.isCalibrated ? 'مطلوب' : 'نیازمند پیگیری کالیبراسیون'),
      };
    });

    const newReport = {
      id: `INS-405-${Math.floor(10 + Math.random() * 89)}`,
      date: visitDate,
      department: selectedDept,
      inspectorName: inspectorName || 'کارشناس کالیبراسیون',
      approvedBySupervisor: role === 'supervisor',
      items: reportItems,
    };

    addInspection(newReport);
    setSuccessMsg(`گزارش بازدید دوره‌ای قسمت «${selectedDept}» ثبت شد و وضعیت ابزارها به‌روزرسانی گردید.`);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  return (
    <div className="space-y-6">
      {/* سربرگ فرم */}
      <div className="no-print p-5 rounded-2xl border border-slate-200 dark:border-purple-500/20 bg-white dark:bg-[#171326]/90 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-300 flex items-center justify-center">
            <CalendarCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold">گزارش بازدید دوره‌ای کالیبراسیون</h3>
              <span className="px-3 py-0.5 text-xs font-mono rounded-full bg-violet-500/15 text-violet-600 dark:text-violet-300">
                TC-F1900
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              دوره تناوب تکمیل فرم: هر ۳ ماه یک‌بار برای هر قسمت کارخانه
            </p>
          </div>
        </div>

        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-purple-500/25 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>چاپ فرم بازدید</span>
        </button>
      </div>

      {successMsg && (
        <div className="no-print p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-xs sm:text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* فرم ثبت بازدید جدید (فقط برای کارشناس کالیبراسیون و سرپرست نت) */}
      {canCreate ? (
        <form
          onSubmit={handleSubmitReport}
          className="no-print p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-purple-500/20 bg-white dark:bg-[#171326]/90 shadow-xs space-y-5"
        >
          <h4 className="font-bold text-sm flex items-center gap-2">
            <Plus className="w-4 h-4 text-violet-500" />
            <span>ثبت گزارش بازدید ۳ ماهه جدید</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                انتخاب قسمت / واحد کارخانه
              </label>
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#1f1a33] border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500"
              >
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                تاریخ بازدید
              </label>
              <input
                type="text"
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                نام و امضاء بازدیدکننده
              </label>
              <input
                type="text"
                value={inspectorName}
                onChange={(e) => setInspectorName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500"
              />
            </div>
          </div>

          {/* جدول چک‌لیست ابزارهای واحد */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
            <table className="w-full text-right border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-white/[0.03] border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-3">کد وسیله</th>
                  <th className="py-3 px-3">نام وسیله</th>
                  <th className="py-3 px-3">تاریخ کالیبراسیون</th>
                  <th className="py-3 px-3">وضعیت برچسب</th>
                  <th className="py-3 px-3">وضعیت کارکرد</th>
                  <th className="py-3 px-3">وضعیت کالیبراسیون</th>
                  <th className="py-3 px-3">اقدام / توضیحات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {deptTools.map((tool) => {
                  const state = getToolCheck(tool);
                  return (
                    <tr key={tool.code}>
                      <td className="py-3 px-3 font-mono font-bold text-violet-600 dark:text-violet-300">
                        {tool.code}
                      </td>
                      <td className="py-3 px-3 font-medium">{tool.name}</td>
                      <td className="py-3 px-3 text-slate-500">{tool.lastCalibrationDate}</td>
                      <td className="py-3 px-3">
                        <select
                          value={state.hasLabel ? 'yes' : 'no'}
                          onChange={(e) =>
                            updateToolCheck(tool.code, 'hasLabel', e.target.value === 'yes', tool)
                          }
                          className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-[#1f1a33] border border-slate-200 dark:border-white/10"
                        >
                          <option value="yes">دارد</option>
                          <option value="no">ندارد</option>
                        </select>
                      </td>
                      <td className="py-3 px-3">
                        <select
                          value={state.isHealthy ? 'healthy' : 'broken'}
                          onChange={(e) =>
                            updateToolCheck(
                              tool.code,
                              'isHealthy',
                              e.target.value === 'healthy',
                              tool
                            )
                          }
                          className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-[#1f1a33] border border-slate-200 dark:border-white/10"
                        >
                          <option value="healthy">سالم</option>
                          <option value="broken">خراب</option>
                        </select>
                      </td>
                      <td className="py-3 px-3">
                        <select
                          value={state.isCalibrated ? 'cal' : 'uncal'}
                          onChange={(e) =>
                            updateToolCheck(
                              tool.code,
                              'isCalibrated',
                              e.target.value === 'cal',
                              tool
                            )
                          }
                          className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-[#1f1a33] border border-slate-200 dark:border-white/10"
                        >
                          <option value="cal">کالیبره است</option>
                          <option value="uncal">کالیبره نیست</option>
                        </select>
                      </td>
                      <td className="py-3 px-3">
                        <input
                          type="text"
                          placeholder="توضیح یا اقدام لازم..."
                          value={state.actionNote}
                          onChange={(e) =>
                            updateToolCheck(tool.code, 'actionNote', e.target.value, tool)
                          }
                          className="w-full min-w-36 px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-slate-400">
              * ثبت این فرم وضعیت ابزارهای این قسمت را به صورت خودکار در سیستم به‌روز می‌کند.
            </span>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-medium bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-600/25 transition-colors cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>ثبت گزارش بازدید دوره‌ای</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="no-print p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-600 dark:text-amber-300 text-xs">
          در نقش «متقاضی / اپراتور» فقط امکان مشاهده سوابق بازدید وجود دارد. برای ثبت بازدید جدید، نقش بالا را تغییر دهید.
        </div>
      )}

      {/* آرشیو گزارش‌های بازدید دوره‌ای ثبت‌شده */}
      <div className="space-y-4">
        <h4 className="font-bold text-sm">سوابق گزارش‌های بازدید دوره‌ای (TC-F1900)</h4>
        {inspections.map((ins) => (
          <div
            key={ins.id}
            className="p-5 rounded-2xl border border-slate-200 dark:border-purple-500/20 bg-white dark:bg-[#171326]/90 shadow-xs space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-white/10 text-xs">
              <div className="flex flex-wrap items-center gap-4">
                <span className="font-mono font-bold text-violet-600 dark:text-violet-300">
                  {ins.id}
                </span>
                <span>
                  قسمت: <strong>{ins.department}</strong>
                </span>
                <span>
                  تاریخ بازدید: <strong>{ins.date}</strong>
                </span>
                <span>
                  بازدیدکننده: <strong>{ins.inspectorName}</strong>
                </span>
              </div>

              {ins.approvedBySupervisor ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 font-medium">
                  <ShieldCheck className="w-4 h-4" />
                  <span>تأیید شده توسط سرپرست نت</span>
                </span>
              ) : canApprove ? (
                <button
                  onClick={() => approveInspection(ins.id)}
                  className="no-print inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>تأیید سرپرست نت</span>
                </button>
              ) : (
                <span className="px-3 py-1 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30">
                  در انتظار تأیید سرپرست نت
                </span>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse text-xs">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-100 dark:border-white/5">
                    <th className="py-2 px-2">کد وسیله</th>
                    <th className="py-2 px-2">نام وسیله</th>
                    <th className="py-2 px-2">برچسب</th>
                    <th className="py-2 px-2">کارکرد</th>
                    <th className="py-2 px-2">کالیبراسیون</th>
                    <th className="py-2 px-2">اقدام / توضیحات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {ins.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 px-2 font-mono font-semibold">{item.toolCode}</td>
                      <td className="py-2.5 px-2">{item.toolName}</td>
                      <td className="py-2.5 px-2">{item.hasLabel ? 'دارد' : 'ندارد'}</td>
                      <td className="py-2.5 px-2">
                        <span className={item.isHealthy ? 'text-emerald-500' : 'text-rose-500'}>
                          {item.isHealthy ? 'سالم' : 'خراب'}
                        </span>
                      </td>
                      <td className="py-2.5 px-2">
                        <span className={item.isCalibrated ? 'text-emerald-500' : 'text-rose-500'}>
                          {item.isCalibrated ? 'کالیبره است' : 'کالیبره نیست'}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-slate-500 dark:text-slate-400">
                        {item.actionNote}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}