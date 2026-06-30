import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ScheduleItem } from './types';
import { parseCSV, DEFAULT_CSV_TEXT } from './data/defaultData';
import AssignmentTab from './components/AssignmentTab';
import LecturerAnalysisTab from './components/LecturerAnalysisTab';
import SubjectAnalysisTab from './components/SubjectAnalysisTab';
import ClassAnalysisTab from './components/ClassAnalysisTab';
import { 
  Upload, 
  BookOpen, 
  Users, 
  Layers, 
  CheckSquare, 
  HelpCircle,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  FileSpreadsheet,
  Download,
  Moon,
  Sun,
  Laptop
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'assignment' | 'lecturer' | 'subject' | 'class'>('assignment');
  const [items, setItems] = useState<ScheduleItem[]>([]);
  const [allLecturers, setAllLecturers] = useState<string[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize data on load
  useEffect(() => {
    const savedItems = localStorage.getItem('scheduling_items');
    const savedLecturers = localStorage.getItem('scheduling_lecturers');

    if (savedItems && savedLecturers) {
      try {
        setItems(JSON.parse(savedItems));
        setAllLecturers(JSON.parse(savedLecturers));
      } catch (e) {
        loadDefaultData();
      }
    } else {
      loadDefaultData();
    }
  }, []);

  // Save to local storage whenever state changes
  useEffect(() => {
    if (items.length > 0) {
      localStorage.setItem('scheduling_items', JSON.stringify(items));
    }
  }, [items]);

  useEffect(() => {
    if (allLecturers.length > 0) {
      localStorage.setItem('scheduling_lecturers', JSON.stringify(allLecturers));
    }
  }, [allLecturers]);

  // Load default data
  const loadDefaultData = () => {
    const defaultParsed = parseCSV(DEFAULT_CSV_TEXT);
    setItems(defaultParsed);
    
    const lecturersSet = new Set<string>();
    defaultParsed.forEach(item => {
      if (item.giangVien && item.giangVien !== 'Chưa phân công') {
        lecturersSet.add(item.giangVien);
      }
    });
    lecturersSet.add('Chưa phân công');
    setAllLecturers(Array.from(lecturersSet).sort());
  };

  // Reset to original CSV
  const handleResetToDefault = () => {
    if (window.confirm('Bạn có chắc chắn muốn khôi phục về phân công mặc định ban đầu không? Các chỉnh sửa hiện tại sẽ bị xóa.')) {
      loadDefaultData();
      alert('Đã khôi phục dữ liệu gốc!');
    }
  };

  // Change Lecturer Assignment for a specific Row
  const handleChangeLecturer = (id: string, newLecturer: string) => {
    setItems(prevItems => 
      prevItems.map(item => 
        item.id === id ? { ...item, giangVien: newLecturer } : item
      )
    );
  };

  // Add custom class row
  const handleAddItem = (newItem: Omit<ScheduleItem, 'id'>) => {
    const id = 'id_' + Math.random().toString(36).substring(2, 11);
    setItems(prev => [...prev, { ...newItem, id }]);
  };

  // Delete course row
  const handleDeleteItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  // Add new lecturer globally
  const handleAddNewLecturer = (name: string) => {
    if (allLecturers.includes(name)) {
      alert('Giảng viên này đã tồn tại trong danh sách!');
      return;
    }
    setAllLecturers(prev => [...prev, name].sort());
  };

  // File Upload Handlers (Drag & Drop + Manual Click)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      readFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.target.files?.[0] || e.dataTransfer.files?.[0];
    if (file) {
      readFile(file);
    }
  };

  const readFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      try {
        const parsed = parseCSV(text);
        if (parsed.length === 0) {
          alert('Không tìm thấy dữ liệu hợp lệ trong tệp tin. Vui lòng kiểm tra lại định dạng file CSV.');
          return;
        }
        setItems(parsed);

        // Extract lecturers
        const lecturersSet = new Set<string>();
        parsed.forEach(item => {
          if (item.giangVien && item.giangVien !== 'Chưa phân công') {
            lecturersSet.add(item.giangVien);
          }
        });
        lecturersSet.add('Chưa phân công');
        setAllLecturers(Array.from(lecturersSet).sort());
        
        alert(`Tải file thành công! Đã nhập ${parsed.length} lớp học từ file CSV.`);
      } catch (err) {
        console.error(err);
        alert('Đã xảy ra lỗi khi phân tích nội dung file CSV.');
      }
    };
    reader.readAsText(file, 'UTF-8');
  };

  // Export current scheduling back to CSV
  const handleExportCSV = () => {
    let csvContent = '\uFEFFMôn;Tên môn;Lớp;Chuyên ngành;Số sinh viên cần học;Part;Giảng viên;Số giờ AP\n';
    items.forEach(item => {
      // Escape names with quotes if they contain newlines or semicolons
      const escapedName = item.tenMon.includes('\n') || item.tenMon.includes(';')
        ? `"${item.tenMon.replace(/"/g, '""')}"`
        : item.tenMon;
      
      csvContent += `${item.mon};${escapedName};${item.lop};${item.chuyenNganh};${item.soSinhVien};${item.part};${item.giangVien};${item.soGio}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'Phan_Cong_Giang_Day_Ky_Moi.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Aggregate general dashboard statistics
  const dashboardStats = useMemo(() => {
    const unassignedCount = items.filter(i => i.giangVien === 'Chưa phân công').length;
    const assignedCount = items.length - unassignedCount;
    const pctAssigned = items.length > 0 ? Math.round((assignedCount / items.length) * 100) : 0;
    
    // Total distinct lecturers with assigned workload
    const activeLecturersCount = new Set(
      items
        .filter(i => i.giangVien && i.giangVien !== 'Chưa phân công')
        .map(i => i.giangVien)
    ).size;

    return {
      unassignedCount,
      assignedCount,
      pctAssigned,
      activeLecturersCount
    };
  }, [items]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col antialiased font-sans">
      
      {/* Upper Navigation & Title Bar */}
      <header className="bg-white border-b-4 border-slate-900 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo Brand Title */}
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-indigo-600 border-2 border-slate-900 rounded-xl flex items-center justify-center text-white shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] shrink-0">
              <FileSpreadsheet className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none">
                EDUSCHEDULE <span className="text-indigo-600 underline decoration-3 underline-offset-2">PRO</span>
              </h1>
              <p className="text-[10px] md:text-xs font-extrabold text-slate-500 tracking-wider uppercase mt-1">
                Công cụ phân công & trực quan hóa cho Trưởng bộ môn
              </p>
            </div>
          </div>

          {/* Quick Metrics Badge and CSV Actions */}
          <div className="flex items-center space-x-3 w-full md:w-auto justify-end">
            
            {/* Completion Rate Indicator */}
            <div className="hidden md:flex items-center space-x-2 bg-slate-100 rounded-xl py-2 px-3.5 border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse border border-slate-900"></span>
              <span className="text-xs font-black uppercase tracking-wider text-slate-700">
                Tỷ lệ phân công: <strong className="text-emerald-600 font-black">{dashboardStats.pctAssigned}%</strong>
              </span>
            </div>

            {/* Export Current Configuration */}
            <button
              onClick={handleExportCSV}
              className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-black uppercase tracking-widest px-4 py-2.5 rounded-xl border-2 border-slate-900 flex items-center gap-1.5 transition-all shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_0px_rgba(15,23,42,1)] cursor-pointer"
              title="Xuất file phân công hiện tại thành định dạng CSV"
            >
              <Download className="w-4 h-4 stroke-[3px]" />
              Xuất CSV
            </button>
          </div>

        </div>
      </header>

      {/* Main Workspace Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        
        {/* Top Interactive Area: File Upload Zone & Tab Selectors */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Tabs Menu Box (Left 8 columns) */}
          <div className="lg:col-span-8">
            <div className="bg-white p-1.5 rounded-2xl border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] flex flex-wrap gap-1">
              <button
                onClick={() => setActiveTab('assignment')}
                className={`flex-1 min-w-[130px] flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer ${
                  activeTab === 'assignment' 
                    ? 'bg-indigo-600 text-white border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]' 
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <CheckSquare className="w-4 h-4 stroke-[2.5]" />
                Phân công
              </button>

              <button
                onClick={() => setActiveTab('lecturer')}
                className={`flex-1 min-w-[130px] flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer ${
                  activeTab === 'lecturer' 
                    ? 'bg-indigo-600 text-white border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]' 
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Users className="w-4 h-4 stroke-[2.5]" />
                Giảng viên
              </button>

              <button
                onClick={() => setActiveTab('subject')}
                className={`flex-1 min-w-[130px] flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer ${
                  activeTab === 'subject' 
                    ? 'bg-indigo-600 text-white border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]' 
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <BookOpen className="w-4 h-4 stroke-[2.5]" />
                Môn học
              </button>

              <button
                onClick={() => setActiveTab('class')}
                className={`flex-1 min-w-[130px] flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer ${
                  activeTab === 'class' 
                    ? 'bg-indigo-600 text-white border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]' 
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Layers className="w-4 h-4 stroke-[2.5]" />
                Lớp học
              </button>
            </div>
          </div>

          {/* Elegant Drag-And-Drop CSV Upload (Right 4 columns) */}
          <div className="lg:col-span-4" id="upload-zone">
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-1.5 bg-white ${
                dragOver 
                  ? 'border-indigo-600 bg-indigo-50/50 shadow-[4px_4px_0px_0px_rgba(79,70,229,1)]' 
                  : 'border-slate-400 hover:border-slate-900 hover:bg-slate-100/50 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className={`p-2 rounded-xl border-2 border-slate-900 ${dragOver ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-700'}`}>
                <Upload className="w-4 h-4 stroke-[2.5]" />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-wider text-slate-800">Tải file .CSV</p>
                <p className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wide mt-0.5">Thả file hoặc click chọn file</p>
              </div>
            </div>
          </div>

        </div>

        {/* Tab content rendered smoothly with simple animation */}
        <div className="min-h-[500px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.18 }}
            >
              {activeTab === 'assignment' && (
                <AssignmentTab
                  items={items}
                  onChangeLecturer={handleChangeLecturer}
                  onAddItem={handleAddItem}
                  onDeleteItem={handleDeleteItem}
                  onResetToDefault={handleResetToDefault}
                  allLecturers={allLecturers}
                  onAddNewLecturer={handleAddNewLecturer}
                />
              )}

              {activeTab === 'lecturer' && (
                <LecturerAnalysisTab items={items} />
              )}

              {activeTab === 'subject' && (
                <SubjectAnalysisTab items={items} />
              )}

              {activeTab === 'class' && (
                <ClassAnalysisTab items={items} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

      </main>

      {/* Footer Branding Area */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between text-xs text-slate-400 font-semibold gap-3">
          <p>© 2026 Hệ thống Phân công & Trực quan hóa Lịch giảng dạy bộ môn.</p>
          <div className="flex items-center space-x-4">
            <span>Phiên bản 1.2.0</span>
            <span className="text-slate-300">|</span>
            <span>Thiết kế cho Trưởng bộ môn</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
