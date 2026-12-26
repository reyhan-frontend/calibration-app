import { createContext, useContext, useEffect, useState } from 'react';
import {
  initialTools,
  initialInspections,
  initialLabRequests,
  initialOutOfCalibrations,
} from '../data/mockData';

const CalibrationContext = createContext();

export function CalibrationProvider({ children }) {
  const [tools, setTools] = useState(() => {
    const saved = localStorage.getItem('cal_tools');
    return saved ? JSON.parse(saved) : initialTools;
  });

  const [inspections, setInspections] = useState(() => {
    const saved = localStorage.getItem('cal_inspections');
    return saved ? JSON.parse(saved) : initialInspections;
  });

  const [labRequests, setLabRequests] = useState(() => {
    const saved = localStorage.getItem('cal_lab_requests');
    return saved ? JSON.parse(saved) : initialLabRequests;
  });

  const [outOfCalibrations, setOutOfCalibrations] = useState(() => {
    const saved = localStorage.getItem('cal_out_reports');
    return saved ? JSON.parse(saved) : initialOutOfCalibrations;
  });

  // ذخیره خودکار تغییرات در localStorage
  useEffect(() => {
    localStorage.setItem('cal_tools', JSON.stringify(tools));
  }, [tools]);

  useEffect(() => {
    localStorage.setItem('cal_inspections', JSON.stringify(inspections));
  }, [inspections]);

  useEffect(() => {
    localStorage.setItem('cal_lab_requests', JSON.stringify(labRequests));
  }, [labRequests]);

  useEffect(() => {
    localStorage.setItem('cal_out_reports', JSON.stringify(outOfCalibrations));
  }, [outOfCalibrations]);

  // توابع مدیریت ابزارها (TC-F2000 و TC-F2100)
  const addTool = (newTool) => {
    setTools((prev) => [{ ...newTool, id: newTool.code }, ...prev]);
  };

  const updateToolStatus = (toolCode, newStatus) => {
    setTools((prev) =>
      prev.map((tool) => (tool.code === toolCode ? { ...tool, status: newStatus } : tool))
    );
  };

  // توابع گزارش بازدید دوره‌ای (TC-F1900)
  const addInspection = (report) => {
    setInspections((prev) => [report, ...prev]);
    // به‌روزرسانی وضعیت ابزارها بر اساس نتیجه بازدید
    report.items.forEach((item) => {
      const nextStatus = !item.isHealthy || !item.isCalibrated ? 'خارج از کالیبره' : 'کالیبره شده';
      updateToolStatus(item.toolCode, nextStatus);
    });
  };

  const approveInspection = (id) => {
    setInspections((prev) =>
      prev.map((ins) => (ins.id === id ? { ...ins, approvedBySupervisor: true } : ins))
    );
  };

  // تابع درخواست آزمایشگاه مرجع (TC-F2200)
  const addLabRequest = (request) => {
    setLabRequests((prev) => [request, ...prev]);
  };

  // توابع اعلام خروج از کالیبره (TC-F2300)
  const addOutOfCalibration = (report) => {
    setOutOfCalibrations((prev) => [report, ...prev]);
    updateToolStatus(report.toolCode, 'خارج از کالیبره');
  };

  const updateOutOfCalibration = (id, updates, nextToolStatus) => {
    setOutOfCalibrations((prev) =>
      prev.map((rep) => (rep.id === id ? { ...rep, ...updates } : rep))
    );
    if (nextToolStatus && updates.toolCode) {
      updateToolStatus(updates.toolCode, nextToolStatus);
    }
  };

  // بازنشانی داده‌ها به حالت اولیه (مفید برای ارائه به استاد)
  const resetDemoData = () => {
    setTools(initialTools);
    setInspections(initialInspections);
    setLabRequests(initialLabRequests);
    setOutOfCalibrations(initialOutOfCalibrations);
  };

  // آمار لحظه‌ای برای داشبورد
  const stats = {
    total: tools.length,
    calibrated: tools.filter((t) => t.status === 'کالیبره شده').length,
    needsInspection: tools.filter((t) => t.status === 'نیاز به بازدید').length,
    outOfCalibration: tools.filter((t) => t.status === 'خارج از کالیبره').length,
  };

  return (
    <CalibrationContext.Provider
      value={{
        tools,
        inspections,
        labRequests,
        outOfCalibrations,
        stats,
        addTool,
        updateToolStatus,
        addInspection,
        approveInspection,
        addLabRequest,
        addOutOfCalibration,
        updateOutOfCalibration,
        resetDemoData,
      }}
    >
      {children}
    </CalibrationContext.Provider>
  );
}

export const useCalibration = () => useContext(CalibrationContext);