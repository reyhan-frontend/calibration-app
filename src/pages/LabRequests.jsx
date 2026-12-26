import { useState } from 'react';
import {
  FlaskConical,
  Plus,
  Trash2,
  Printer,
  CheckCircle2,
  Send,
} from 'lucide-react';
import { useCalibration } from '../context/CalibrationContext';

export default function LabRequests({ role }) {
  const { tools, labRequests, addLabRequest } = useCalibration();

  // ابزارهایی که کالیبراسیون خارجی دارند یا خارج از کالیبره هستند در اولویت نمایش قرار می‌گیرند
  const sortedTools = [...tools].sort((a, b) => {
    const aPriority = a.calibrationType === 'خارجی' || a.status === 'خارج از کالیبره' ? 0 : 1;
    const bPriority = b.calibrationType === 'خارجی' || b.status === 'خارج از کالیبره' ? 0 : 1;
    return aPriority - bPriority;
  });

  const [labName, setLabName] = useState('آزمایشگاه مرجع استاندارد و کالیبراسیون ایران');
  const [requestDate, setRequestDate] = useState('1405/09/25');
  const [selectedCode, setSelectedCode] = useState(sortedTools[0]?.code || '');
  const [draftItems, setDraftItems] = useState([]);
  const [successMsg, setSuccessMsg] = useState('');

  const canCreate = role === 'inspector' || role === 'supervisor';

  const handleAddToolToList = () => {
    const tool = tools.find((t) => t.code === selectedCode);
    if (!tool) return;
    if (draftItems.some((item) => item.toolCode === tool.code)) return;

    setDraftItems((prev) => [
      ...prev,
      {
        toolCode: tool.code,
        toolName: tool.name,
        brand: tool.brand,
        location: tool.location,
        accuracy: tool.accuracy,
        nominalRange: tool.nominalRange,
        requestedRange: tool.workingRange,
        notes: 'کالیبراسیون دوره‌ای و صدور گواهینامه معتبر',
      },
    ]);
  };

  const updateDraftItem = (code, field, value) => {
    setDraftItems((prev) =>
      prev.map((item) => (item.toolCode === code ? { ...item, [field]: value } : item))
    );
  };

  const removeDraftItem = (code) => {
    setDraftItems((prev) => prev.filter((item) => item.toolCode !== code));
  };

  const handleSubmitRequest = (e) => {
    e.preventDefault();
    if (!labName.trim() || draftItems.length === 0) return;

    const newReq = {
      id: `LAB-405-${Math.floor(15 + Math.random() * 80)}`,
      date: requestDate,
      labName,
      items: draftItems,
    };

    addLabRequest(newReq);
    setDraftItems([]);
    setSuccessMsg(`درخواست کالیبراسیون (${newReq.id}) برای «${labName}» با موفقیت صادر شد.`);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  return (
    <div className="space-y-6">
      {/* سربرگ فرم */}
      <div className="no-print p-5 rounded-2xl border border-slate-200 dark:border-purple-500/20 bg-white dark:bg-[#171326]/90 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-300 flex items-center justify-center">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold">درخواست انجام کالیبراسیون از آزمایشگاه مرجع</h3>
              <span className="px-3 py-0.5 text-xs font-mono rounded-full bg-violet-500/15 text-violet-600 dark:text-violet-300">
                TC-F2200
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              ویژه ابزارهای دارای کالیبراسیون خارجی (خ) جهت اعزام به آزمایشگاه همکار استاندارد
            </p>
          </div>
        </div>

        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-purple-500/25 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>چاپ نامه درخواست</span>
        </button>
      </div>

      {successMsg && (
        <div className="no-print p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-xs sm:text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* بخش ثبت درخواست جدید */}
      {canCreate ? (
        <form
          onSubmit={handleSubmitRequest}
          className="no-print p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-purple-500/20 bg-white dark:bg-[#171326]/90 shadow-xs space-y-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
            <div className="md:col-span-2">
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                نام آزمایشگاه مرجع *
              </label>
              <input
                type="text"
                value={labName}
                onChange={(e) => setLabName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                تاریخ درخواست
              </label>
              <input
                type="text"
                value={requestDate}
                onChange={(e) => setRequestDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500"
              />
            </div>
          </div>

          {/* انتخاب ابزار و افزودن به جدول درخواست */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 p-4 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
            <div className="flex-1">
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                انتخاب ابزار اندازه‌گیری جهت افزودن به لیست اعزام
              </label>
              <select
                value={selectedCode}
                onChange={(e) => setSelectedCode(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-xs sm:text-sm bg-white dark:bg-[#1f1a33] border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500"
              >
                {sortedTools.map((t) => (
                  <option key={t.code} value={t.code}>
                    {t.code} — {t.name} ({t.location} | کالیبراسیون {t.calibrationType})
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={handleAddToolToList}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium bg-violet-600/15 text-violet-700 dark:text-violet-300 border border-violet-500/30 hover:bg-violet-600 hover:text-white transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>افزودن به جدول</span>
            </button>
          </div>

          {/* جدول ابزارهای انتخاب‌شده */}
          {draftItems.length > 0 && (
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
              <table className="w-full text-right border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-white/[0.03] border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400">
                    <th className="py-3 px-2">ردیف</th>
                    <th className="py-3 px-2">کد ابزار</th>
                    <th className="py-3 px-2">نام ابزار</th>
                    <th className="py-3 px-2">شرکت سازنده</th>
                    <th className="py-3 px-2">دقت</th>
                    <th className="py-3 px-2">گستره نامی</th>
                    <th className="py-3 px-2">گستره درخواستی</th>
                    <th className="py-3 px-2">توضیحات</th>
                    <th className="py-3 px-2">حذف</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {draftItems.map((item, idx) => (
                    <tr key={item.toolCode}>
                      <td className="py-2.5 px-2">{idx + 1}</td>
                      <td className="py-2.5 px-2 font-mono font-bold text-violet-600 dark:text-violet-300">
                        {item.toolCode}
                      </td>
                      <td className="py-2.5 px-2 font-medium">{item.toolName}</td>
                      <td className="py-2.5 px-2 text-slate-500">{item.brand}</td>
                      <td className="py-2.5 px-2 font-mono" dir="ltr">
                        {item.accuracy}
                      </td>
                      <td className="py-2.5 px-2 font-mono" dir="ltr">
                        {item.nominalRange}
                      </td>
                      <td className="py-2.5 px-2">
                        <input
                          type="text"
                          value={item.requestedRange}
                          onChange={(e) =>
                            updateDraftItem(item.toolCode, 'requestedRange', e.target.value)
                          }
                          className="w-28 px-2 py-1 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 font-mono"
                          dir="ltr"
                        />
                      </td>
                      <td className="py-2.5 px-2">
                        <input
                          type="text"
                          value={item.notes}
                          onChange={(e) =>
                            updateDraftItem(item.toolCode, 'notes', e.target.value)
                          }
                          className="w-44 px-2 py-1 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10"
                        />
                      </td>
                      <td className="py-2.5 px-2">
                        <button
                          type="button"
                          onClick={() => removeDraftItem(item.toolCode)}
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={draftItems.length === 0}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-medium bg-violet-600 hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed text-white shadow-lg shadow-violet-600/25 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>صدور نهایی درخواست آزمایشگاه ({draftItems.length} ابزار)</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="no-print p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-600 dark:text-amber-300 text-xs">
          در نقش «متقاضی / اپراتور» امکان صدور نامه به آزمایشگاه مرجع وجود ندارد.
        </div>
      )}

      {/* سوابق درخواست‌های صادرشده */}
      <div className="space-y-4">
        <h4 className="font-bold text-sm">درخواست‌های صادرشده به آزمایشگاه مرجع (TC-F2200)</h4>
        {labRequests.map((req) => (
          <div
            key={req.id}
            className="p-5 rounded-2xl border border-slate-200 dark:border-purple-500/20 bg-white dark:bg-[#171326]/90 shadow-xs space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-white/10 text-xs">
              <div className="flex flex-wrap items-center gap-4">
                <span className="font-mono font-bold text-violet-600 dark:text-violet-300">
                  {req.id}
                </span>
                <span>
                  آزمایشگاه مرجع: <strong>{req.labName}</strong>
                </span>
              </div>
              <span className="text-slate-500">تاریخ: {req.date}</span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300">
              خواهشمند است نسبت به کالیبره نمودن ابزار اندازه‌گیری ذیل با مشخصات زیر اقدام و نتیجه را گزارش دهید:
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse text-xs">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-100 dark:border-white/5">
                    <th className="py-2 px-2">ردیف</th>
                    <th className="py-2 px-2">کد ابزار</th>
                    <th className="py-2 px-2">نام ابزار</th>
                    <th className="py-2 px-2">سازنده</th>
                    <th className="py-2 px-2">محل نصب</th>
                    <th className="py-2 px-2">دقت</th>
                    <th className="py-2 px-2">گستره نامی</th>
                    <th className="py-2 px-2">گستره درخواستی</th>
                    <th className="py-2 px-2">توضیحات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {req.items.map((item, i) => (
                    <tr key={i}>
                      <td className="py-2.5 px-2">{i + 1}</td>
                      <td className="py-2.5 px-2 font-mono font-semibold">{item.toolCode}</td>
                      <td className="py-2.5 px-2">{item.toolName}</td>
                      <td className="py-2.5 px-2">{item.brand}</td>
                      <td className="py-2.5 px-2">{item.location}</td>
                      <td className="py-2.5 px-2 font-mono" dir="ltr">
                        {item.accuracy}
                      </td>
                      <td className="py-2.5 px-2 font-mono" dir="ltr">
                        {item.nominalRange}
                      </td>
                      <td className="py-2.5 px-2 font-mono text-violet-500" dir="ltr">
                        {item.requestedRange}
                      </td>
                      <td className="py-2.5 px-2 text-slate-500 dark:text-slate-400">{item.notes}</td>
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