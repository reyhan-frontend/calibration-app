import { useState } from 'react';
import {
  Search,
  Plus,
  Printer,
  X,
  CheckCircle2,
  ShieldCheck,
  MapPin,
  Thermometer,
  PackageCheck,
  FileText,
} from 'lucide-react';
import { useCalibration } from '../context/CalibrationContext';

const filterOptions = ['همه', 'کالیبراسیون', 'تصدیق', 'نیاز ندارد'];

const emptyForm = {
  code: '',
  name: '',
  brand: '',
  location: '',
  quantity: '',
  unit: '',
  accuracy: '',
  nominalRange: '',
  workingRange: '',
  periodMonths: 12,
  controlMethod: 'کالیبراسیون',
  calibrationType: 'داخلی',
  status: 'کالیبره شده',
  lastCalibrationDate: '1405/09/25',
  nextCalibrationDate: '1406/09/25',
  referenceListNo: 'REF-2000-08',
  envConditions: 'دمای محیط ۲۰ ± ۲ درجه سانتی‌گراد، رطوبت حداکثر ۶۰٪',
  storageConditions: 'نگهداری در جعبه مخصوص و دور از رطوبت و ضربه',
  notes: '',
};

export default function ToolsList({ role }) {
  const { tools, addTool } = useCalibration();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMethod, setSelectedMethod] = useState('همه');
  const [selectedToolCode, setSelectedToolCode] = useState(tools[0]?.code || null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [errorMsg, setErrorMsg] = useState('');

  // دسترسی ثبت ابزار جدید فقط برای سرپرست نت و کارشناس کالیبراسیون
  const canAddTool = role === 'supervisor' || role === 'inspector';

  // فیلتر کردن ابزارها بر اساس جستجو و روش کنترل
  const filteredTools = tools.filter((tool) => {
    const matchesMethod =
      selectedMethod === 'همه' || tool.controlMethod === selectedMethod;

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      tool.code.toLowerCase().includes(q) ||
      tool.name.toLowerCase().includes(q) ||
      tool.brand.toLowerCase().includes(q) ||
      tool.location.toLowerCase().includes(q);

    return matchesMethod && matchesSearch;
  });

  // ابزار انتخاب‌شده برای نمایش در شناسنامه (TC-F2100)
  const selectedTool =
    tools.find((t) => t.code === selectedToolCode) || filteredTools[0] || null;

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

  const handleCreateTool = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.code.trim() || !formData.name.trim()) {
      setErrorMsg('لطفاً کد وسیله و نام وسیله را وارد کنید.');
      return;
    }

    const exists = tools.some(
      (t) => t.code.toLowerCase() === formData.code.trim().toLowerCase()
    );
    if (exists) {
      setErrorMsg('ابزاری با این کد قبلاً ثبت شده است. یک کد یکتا وارد کنید.');
      return;
    }

    const newItem = {
      ...formData,
      code: formData.code.trim().toUpperCase(),
      periodMonths: formData.controlMethod === 'نیاز ندارد' ? 0 : Number(formData.periodMonths),
    };

    addTool(newItem);
    setSelectedToolCode(newItem.code);
    setFormData(emptyForm);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* نوار ابزار بالا: عنوان فرم + فیلترها + جستجو + دکمه ثبت ابزار */}
      <div className="no-print p-5 rounded-2xl border border-slate-200 dark:border-purple-500/20 bg-white dark:bg-[#171326]/90 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-bold">فهرست وسایل اندازه‌گیری</h3>
            <span className="px-3 py-1 text-xs font-mono rounded-full bg-violet-500/15 text-violet-600 dark:text-violet-300">
              TC-F2000
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              ({filteredTools.length} ابزار)
            </span>
          </div>

          {canAddTool ? (
            <button
              onClick={() => {
                setErrorMsg('');
                setIsModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-600/25 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>ثبت ابزار جدید</span>
            </button>
          ) : (
            <span className="text-xs text-amber-600 dark:text-amber-400 bg-amber-500/10 px-3 py-1.5 rounded-xl border border-amber-500/20">
              حالت مشاهده (برای ثبت ابزار جدید نقش را به کارشناس یا سرپرست تغییر دهید)
            </span>
          )}
        </div>

        {/* بخش جستجو و دکمه‌های فیلتر روش کنترل */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-white/5">
          <div className="flex flex-wrap items-center gap-2">
            {filterOptions.map((method) => (
              <button
                key={method}
                onClick={() => setSelectedMethod(method)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  selectedMethod === method
                    ? 'bg-violet-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
                }`}
              >
                {method === 'همه' ? 'همه روش‌های کنترل' : method}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجوی کد، نام، مارک یا واحد..."
              className="w-full pr-10 pl-3 py-2 rounded-xl text-xs sm:text-sm bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-purple-500/20 outline-none focus:border-violet-500"
            />
          </div>
        </div>
      </div>

      {/* نمای دوتایی: جدول فهرست ابزارها (راست) + شناسنامه ابزار انتخابی (چپ) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* جدول فهرست ابزارها (TC-F2000) */}
        <div className="no-print xl:col-span-7 rounded-2xl border border-slate-200 dark:border-purple-500/20 bg-white dark:bg-[#171326]/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] text-slate-500 dark:text-slate-400 text-xs">
                  <th className="py-3.5 px-3 font-medium">کد وسیله</th>
                  <th className="py-3.5 px-3 font-medium">نام وسیله</th>
                  <th className="py-3.5 px-3 font-medium hidden sm:table-cell">سازنده</th>
                  <th className="py-3.5 px-3 font-medium hidden md:table-cell">دقت</th>
                  <th className="py-3.5 px-3 font-medium hidden lg:table-cell">دوره (ماه)</th>
                  <th className="py-3.5 px-3 font-medium">روش کنترل</th>
                  <th className="py-3.5 px-3 font-medium">وضعیت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {filteredTools.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400 text-xs">
                      هیچ ابزاری با این فیلتر یا عبارت جستجو پیدا نشد.
                    </td>
                  </tr>
                ) : (
                  filteredTools.map((tool) => {
                    const isSelected = selectedTool?.code === tool.code;
                    return (
                      <tr
                        key={tool.code}
                        onClick={() => setSelectedToolCode(tool.code)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-violet-600/10 dark:bg-violet-500/15'
                            : 'hover:bg-slate-50 dark:hover:bg-white/[0.03]'
                        }`}
                      >
                        <td className="py-3.5 px-3 font-mono font-bold text-violet-600 dark:text-violet-300 border-r-4 border-transparent data-[selected=true]:border-violet-600"
                          data-selected={isSelected}
                        >
                          {tool.code}
                        </td>
                        <td className="py-3.5 px-3 font-medium">
                          <div>{tool.name}</div>
                          <div className="text-[11px] text-slate-400 sm:hidden">{tool.location}</div>
                        </td>
                        <td className="py-3.5 px-3 text-slate-500 dark:text-slate-400 hidden sm:table-cell">
                          {tool.brand}
                        </td>
                        <td className="py-3.5 px-3 font-mono text-xs text-slate-600 dark:text-slate-300 hidden md:table-cell" dir="ltr">
                          {tool.accuracy}
                        </td>
                        <td className="py-3.5 px-3 text-center text-slate-500 dark:text-slate-400 hidden lg:table-cell">
                          {tool.periodMonths > 0 ? tool.periodMonths : '—'}
                        </td>
                        <td className="py-3.5 px-3 text-xs">{tool.controlMethod}</td>
                        <td className="py-3.5 px-3">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-medium border ${getStatusBadge(
                              tool.status
                            )}`}
                          >
                            {tool.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* پنل شناسنامه ابزار اندازه‌گیری (TC-F2100) */}
        <div className="xl:col-span-5 p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-purple-500/25 bg-white dark:bg-[#171326]/95 shadow-xs space-y-5">
          {selectedTool ? (
            <>
              {/* سربرگ شناسنامه */}
              <div className="flex items-start justify-between gap-2 pb-4 border-b border-slate-200 dark:border-white/10">
                <div>
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-violet-500" />
                    <h4 className="font-bold text-base">شناسنامه ابزار اندازه‌گیری</h4>
                    <span className="px-2.5 py-0.5 text-[11px] font-mono rounded-full bg-violet-500/15 text-violet-600 dark:text-violet-300">
                      TC-F2100
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    شماره فهرست مرجع: <span className="font-mono">{selectedTool.referenceListNo}</span>
                  </p>
                </div>

                <span className="px-3 py-1 rounded-xl text-xs font-semibold bg-violet-600/15 text-violet-700 dark:text-violet-300 border border-violet-500/30">
                  کالیبراسیون {selectedTool.calibrationType}
                </span>
              </div>

              {/* نام و مشخصات هویتی ابزار */}
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h5 className="text-lg font-bold">{selectedTool.name}</h5>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    شناسه ابزار: <strong className="font-mono text-violet-500">{selectedTool.code}</strong> | سازنده:{' '}
                    <strong>{selectedTool.brand}</strong>
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(
                    selectedTool.status
                  )}`}
                >
                  {selectedTool.status}
                </span>
              </div>

              {/* جدول مشخصات فنی (مطابق جدول میانی فرم TC-F2100) */}
              <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/5 text-xs">
                <div>
                  <span className="text-slate-400 block">کمیت قابل اندازه‌گیری</span>
                  <span className="font-semibold mt-0.5 block">
                    {selectedTool.quantity} ({selectedTool.unit})
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">دقت ابزار</span>
                  <span className="font-mono font-semibold mt-0.5 block" dir="ltr">
                    {selectedTool.accuracy}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">دامنه اندازه‌گیری (نامی)</span>
                  <span className="font-mono font-semibold mt-0.5 block" dir="ltr">
                    {selectedTool.nominalRange}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">دامنه کاربرد مجاز</span>
                  <span className="font-mono font-semibold mt-0.5 block" dir="ltr">
                    {selectedTool.workingRange}
                  </span>
                </div>
                <div className="col-span-2 pt-2 border-t border-slate-200/70 dark:border-white/5 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-violet-500 shrink-0" />
                  <span>
                    محل نصب / کاربرد: <strong>{selectedTool.location}</strong>
                  </span>
                </div>
              </div>

              {/* شرایط محیطی و نگهداری */}
              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    <Thermometer className="w-4 h-4 text-amber-500" />
                    <span>شرایط محیطی کارکرد ابزار:</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                    {selectedTool.envConditions}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/5">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    <PackageCheck className="w-4 h-4 text-emerald-500" />
                    <span>شرایط نگهداری و جابه‌جایی:</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                    {selectedTool.storageConditions}
                  </p>
                </div>
              </div>

              {/* تاریخ‌ها و تأییدیه سرپرست نت */}
              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200 dark:border-white/10">
                <div>
                  <span className="text-slate-400 block">آخرین کالیبراسیون</span>
                  <span className="font-semibold">{selectedTool.lastCalibrationDate}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">انقضای کالیبراسیون</span>
                  <span className="font-semibold">{selectedTool.nextCalibrationDate}</span>
                </div>
                <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                  <ShieldCheck className="w-4 h-4" />
                  <span>تأیید سرپرست نت</span>
                </div>
              </div>

              {/* دکمه چاپ شناسنامه */}
              <div className="no-print pt-2">
                <button
                  onClick={() => window.print()}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-medium bg-violet-600 hover:bg-violet-700 text-white transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>چاپ شناسنامه ابزار (PDF)</span>
                </button>
              </div>
            </>
          ) : (
            <p className="text-center text-xs text-slate-400 py-10">
              یک ابزار را از جدول انتخاب کنید تا شناسنامه آن نمایش داده شود.
            </p>
          )}
        </div>
      </div>

      {/* مودال ثبت ابزار جدید (TC-F2000 + TC-F2100) */}
      {isModalOpen && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-purple-500/30 bg-white dark:bg-[#171326] p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <div>
                <h4 className="font-bold text-base">ثبت وسیله اندازه‌گیری جدید</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  تکمیل همزمان اطلاعات فهرست جامع (TC-F2000) و شناسنامه (TC-F2100)
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleCreateTool} className="space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                    کد وسیله *
                  </label>
                  <input
                    type="text"
                    placeholder="مثلاً MC-401"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500 font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                    نام وسیله اندازه‌گیری *
                  </label>
                  <input
                    type="text"
                    placeholder="مثلاً میکرومتر خارجی ۲۵ میلی‌متری"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                    سازنده / مارک
                  </label>
                  <input
                    type="text"
                    placeholder="Mitutoyo"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                    محل نصب / واحد کاربرد
                  </label>
                  <input
                    type="text"
                    placeholder="مثلاً کارگاه تراشکاری"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">کمیت</label>
                  <input
                    type="text"
                    placeholder="طول / فشار"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">یکا</label>
                  <input
                    type="text"
                    placeholder="mm / bar"
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">دقت</label>
                  <input
                    type="text"
                    placeholder="0.01 mm"
                    value={formData.accuracy}
                    onChange={(e) => setFormData({ ...formData, accuracy: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                    دوره تناوب (ماه)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formData.periodMonths}
                    onChange={(e) => setFormData({ ...formData, periodMonths: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                    دامنه اندازه‌گیری (نامی)
                  </label>
                  <input
                    type="text"
                    placeholder="0 - 25 mm"
                    value={formData.nominalRange}
                    onChange={(e) => setFormData({ ...formData, nominalRange: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                    دامنه مورد استفاده (کاربرد)
                  </label>
                  <input
                    type="text"
                    placeholder="0 - 20 mm"
                    value={formData.workingRange}
                    onChange={(e) => setFormData({ ...formData, workingRange: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                    چگونگی کنترل وسیله (TC-F2000)
                  </label>
                  <select
                    value={formData.controlMethod}
                    onChange={(e) => setFormData({ ...formData, controlMethod: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#1f1a33] border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500"
                  >
                    <option value="کالیبراسیون">کالیبراسیون</option>
                    <option value="تصدیق">تصدیق</option>
                    <option value="نیاز ندارد">نیاز ندارد</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                    نوع کالیبراسیون (TC-F2100)
                  </label>
                  <select
                    value={formData.calibrationType}
                    onChange={(e) => setFormData({ ...formData, calibrationType: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#1f1a33] border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500"
                  >
                    <option value="داخلی">کالیبراسیون داخلی (د)</option>
                    <option value="خارجی">کالیبراسیون خارجی (خ)</option>
                    <option value="ندارد">کالیبراسیون ندارد (ن)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  شرایط محیطی کارکرد ابزار
                </label>
                <input
                  type="text"
                  value={formData.envConditions}
                  onChange={(e) => setFormData({ ...formData, envConditions: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                  شرایط نگهداری و جابه‌جایی
                </label>
                <input
                  type="text"
                  value={formData.storageConditions}
                  onChange={(e) => setFormData({ ...formData, storageConditions: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 outline-none focus:border-violet-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5 cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-medium bg-violet-600 hover:bg-violet-700 text-white cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>ذخیره ابزار و ایجاد شناسنامه</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}