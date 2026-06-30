import React, { useState, useMemo } from 'react';
import { ScheduleItem } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  ReferenceLine
} from 'recharts';
import { 
  Search, 
  Filter, 
  UserPlus, 
  AlertTriangle, 
  Plus, 
  Trash2, 
  RefreshCw, 
  CheckCircle,
  FileText,
  UserCheck
} from 'lucide-react';

interface AssignmentTabProps {
  items: ScheduleItem[];
  onChangeLecturer: (id: string, newLecturer: string) => void;
  onAddItem: (newItem: Omit<ScheduleItem, 'id'>) => void;
  onDeleteItem: (id: string) => void;
  onResetToDefault: () => void;
  allLecturers: string[];
  onAddNewLecturer: (name: string) => void;
}

export default function AssignmentTab({
  items,
  onChangeLecturer,
  onAddItem,
  onDeleteItem,
  onResetToDefault,
  allLecturers,
  onAddNewLecturer
}: AssignmentTabProps) {
  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState('All');
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [showUnassignedOnly, setShowUnassignedOnly] = useState(false);
  const [showAddLecturerModal, setShowAddLecturerModal] = useState(false);
  const [newLecturerName, setNewLecturerName] = useState('');
  
  // State for Add Custom Subject Form
  const [showAddRowForm, setShowAddRowForm] = useState(false);
  const [newMon, setNewMon] = useState('');
  const [newTenMon, setNewTenMon] = useState('');
  const [newLop, setNewLop] = useState('');
  const [newChuyenNganh, setNewChuyenNganh] = useState('');
  const [newSoSinhVien, setNewSoSinhVien] = useState(20);
  const [newPart, setNewPart] = useState('2 Part');
  const [newGiangVien, setNewGiangVien] = useState('Chưa phân công');
  const [newSoGio, setNewSoGio] = useState(48);

  // Extract unique classes and subjects for filtering
  const classesList = useMemo(() => {
    const list = new Set<string>();
    items.forEach(item => {
      if (item.lop) list.add(item.lop);
    });
    return ['All', ...Array.from(list).sort()];
  }, [items]);

  const subjectsList = useMemo(() => {
    const list = new Set<string>();
    items.forEach(item => {
      if (item.mon) list.add(item.mon);
    });
    return ['All', ...Array.from(list).sort()];
  }, [items]);

  // Handle Add Lecturer
  const handleAddLecturerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newLecturerName.trim();
    if (name) {
      onAddNewLecturer(name);
      setNewLecturerName('');
      setShowAddLecturerModal(false);
    }
  };

  // Handle Add Subject Row
  const handleAddRowSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMon.trim() || !newTenMon.trim() || !newLop.trim()) {
      alert('Vui lòng điền đầy đủ Mã môn, Tên môn và Lớp học!');
      return;
    }
    onAddItem({
      mon: newMon.trim(),
      tenMon: newTenMon.trim(),
      lop: newLop.trim(),
      chuyenNganh: newChuyenNganh.trim(),
      soSinhVien: newSoSinhVien,
      part: newPart,
      giangVien: newGiangVien,
      soGio: newSoGio,
    });
    // Reset form
    setNewMon('');
    setNewTenMon('');
    setNewLop('');
    setNewChuyenNganh('');
    setNewSoSinhVien(20);
    setNewSoGio(48);
    setShowAddRowForm(false);
  };

  // Filtered schedule list
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchSearch = 
        item.mon.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.tenMon.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.giangVien.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchClass = selectedClass === 'All' || item.lop === selectedClass;
      const matchSubject = selectedSubject === 'All' || item.mon === selectedSubject;
      const matchUnassigned = !showUnassignedOnly || item.giangVien === 'Chưa phân công';

      return matchSearch && matchClass && matchSubject && matchUnassigned;
    });
  }, [items, searchTerm, selectedClass, selectedSubject, showUnassignedOnly]);

  // Calculate total hours per lecturer for the dynamic chart
  const lecturerHoursData = useMemo(() => {
    const hoursMap: { [name: string]: number } = {};
    
    // Initialize map with all known lecturers, set hours to 0
    allLecturers.forEach(l => {
      if (l !== 'Chưa phân công') {
        hoursMap[l] = 0;
      }
    });
    
    // Add hours
    items.forEach(item => {
      const gv = item.giangVien;
      if (gv && gv !== 'Chưa phân công') {
        hoursMap[gv] = (hoursMap[gv] || 0) + item.soGio;
      }
    });

    return Object.entries(hoursMap).map(([name, hours]) => {
      let status = 'Tải nhẹ';
      let color = '#10B981'; // Green
      if (hours > 120) {
        status = 'Quá tải nặng';
        color = '#EF4444'; // Red
      } else if (hours > 90) {
        status = 'Quá tải nhẹ';
        color = '#F59E0B'; // Orange
      } else if (hours >= 45) {
        status = 'Tải tối ưu';
        color = '#3B82F6'; // Blue
      }
      return {
        name,
        'Số giờ': hours,
        status,
        color
      };
    }).sort((a, b) => b['Số giờ'] - a['Số giờ']);
  }, [items, allLecturers]);

  // General metrics
  const totalHoursAssigned = useMemo(() => {
    return items.reduce((sum, item) => sum + (item.giangVien !== 'Chưa phân công' ? item.soGio : 0), 0);
  }, [items]);

  const totalHoursUnassigned = useMemo(() => {
    return items.reduce((sum, item) => sum + (item.giangVien === 'Chưa phân công' ? item.soGio : 0), 0);
  }, [items]);

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5" id="overview-metrics">
        <div className="bg-white p-5 rounded-2xl border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600 border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] shrink-0">
            <FileText className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest">Tổng số lớp môn học</p>
            <p className="text-2xl font-black text-slate-950 leading-none mt-1">{items.length}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600 border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] shrink-0">
            <UserCheck className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest">Đã phân công</p>
            <p className="text-xl font-black text-emerald-600 leading-none mt-1">
              {items.filter(i => i.giangVien !== 'Chưa phân công').length} / {items.length} lớp
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-sky-50 text-sky-600 border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] shrink-0">
            <CheckCircle className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest">Giờ đã phân công</p>
            <p className="text-xl font-black text-sky-600 leading-none mt-1">{totalHoursAssigned} AP Hours</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600 border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] shrink-0">
            <AlertTriangle className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest">Giờ chưa phân công</p>
            <p className="text-xl font-black text-amber-600 leading-none mt-1">{totalHoursUnassigned} AP Hours</p>
          </div>
        </div>
      </div>

      {/* Grid: 1/3 Chart of Lecturer Workloads, 2/3 Scheduling Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Workload Tracker Panel */}
        <div className="bg-white p-5 rounded-2xl border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] flex flex-col justify-between" id="workload-tracker">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-900">Tải giờ Giảng viên (AP Hours)</h3>
              <button 
                onClick={() => setShowAddLecturerModal(true)}
                className="text-indigo-600 hover:text-indigo-800 text-xs font-black uppercase tracking-wider flex items-center gap-1 cursor-pointer bg-indigo-50 px-2.5 py-1.5 rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_0px_rgba(15,23,42,1)] transition-all"
              >
                <UserPlus className="w-3.5 h-3.5 stroke-[2.5]" />
                Thêm GV
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-4 leading-relaxed font-medium">
              Biểu đồ cập nhật tự động khi thay đổi giảng viên ở bảng bên cạnh.
              <span className="block mt-1 font-bold text-slate-700 uppercase tracking-wide text-[9px]">Ngưỡng quá tải: &gt; 90 giờ (vàng), &gt; 120 giờ (đỏ).</span>
            </p>
          </div>

          <div className="h-[360px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={lecturerHoursData}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={true} vertical={false} />
                <XAxis type="number" stroke="#1E293B" fontSize={11} tick={{ fontWeight: 600 }} />
                <YAxis dataKey="name" type="category" stroke="#1E293B" fontSize={11} width={80} tick={{ fontWeight: 800, textTransform: 'uppercase' }} />
                <Tooltip 
                  formatter={(value: any, name: any, props: any) => [`${value} giờ (${props.payload.status})`, 'Tổng giờ AP']}
                  contentStyle={{ backgroundColor: '#1E293B', color: '#F8FAFC', borderRadius: '8px', border: 'none', fontSize: '12px' }}
                />
                <ReferenceLine x={120} stroke="#EF4444" strokeWidth={2} strokeDasharray="3 3" label={{ value: 'Tối đa (120)', position: 'top', fill: '#EF4444', fontSize: '10px', fontWeight: 'bold' }} />
                <ReferenceLine x={90} stroke="#F59E0B" strokeWidth={2} strokeDasharray="3 3" label={{ value: 'Đầy tải (90)', position: 'top', fill: '#F59E0B', fontSize: '10px', fontWeight: 'bold' }} />
                <Bar dataKey="Số giờ" radius={[0, 4, 4, 0]} barSize={14}>
                  {lecturerHoursData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="#0f172a" strokeWidth={1} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 pt-3 border-t-2 border-slate-100 flex flex-wrap gap-x-4 gap-y-1.5 text-[10px] text-slate-600 font-extrabold uppercase tracking-wider justify-center">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-emerald-500 inline-block border border-slate-900"></span> Dưới 45g
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-blue-500 inline-block border border-slate-900"></span> 45g - 90g
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-amber-500 inline-block border border-slate-900"></span> 91g - 120g
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-red-500 inline-block border border-slate-900"></span> Trên 120g
            </span>
          </div>
        </div>

        {/* Scheduling Table Panel */}
        <div className="bg-white p-5 rounded-2xl border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] lg:col-span-2 flex flex-col justify-between" id="assignment-table-panel">
          <div>
            {/* Header Controls */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 flex items-center gap-2">
                Bảng Phân Công Lớp Học
                <span className="px-2.5 py-0.5 text-[10px] bg-indigo-50 text-indigo-700 rounded-full font-black border border-slate-300">
                  {filteredItems.length} kết quả
                </span>
              </h3>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowAddRowForm(!showAddRowForm)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-3 py-2 rounded-xl font-black uppercase tracking-wider border-2 border-slate-900 flex items-center gap-1.5 transition shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[3px]" />
                  Thêm lớp học
                </button>
                <button
                  onClick={onResetToDefault}
                  title="Khôi phục lại dữ liệu gốc từ file CSV"
                  className="bg-white hover:bg-slate-50 text-slate-700 text-xs px-3 py-2 rounded-xl font-black uppercase tracking-wider border-2 border-slate-900 flex items-center gap-1.5 transition shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 stroke-[2.5]" />
                  Reset
                </button>
              </div>
            </div>

            {/* Quick Filters */}
            <div className="bg-slate-100 p-4 rounded-xl border-2 border-slate-900 grid grid-cols-1 md:grid-cols-4 gap-3 mb-5 text-xs shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5 stroke-[2.5]" />
                <input
                  type="text"
                  placeholder="Tìm môn, giảng viên..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-white pl-8 pr-3 py-1.5 rounded-lg border-2 border-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 placeholder-slate-400"
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-slate-700 font-extrabold uppercase tracking-wider shrink-0 text-[10px]">Lớp:</span>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="w-full bg-white px-2 py-1.5 rounded-lg border-2 border-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800"
                >
                  {classesList.map(c => (
                    <option key={c} value={c}>{c === 'All' ? 'Tất cả lớp' : c}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-slate-700 font-extrabold uppercase tracking-wider shrink-0 text-[10px]">Môn:</span>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="w-full bg-white px-2 py-1.5 rounded-lg border-2 border-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800"
                >
                  {subjectsList.map(s => (
                    <option key={s} value={s}>{s === 'All' ? 'Tất cả môn' : s}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center">
                <label className="flex items-center gap-2 text-slate-800 font-black uppercase tracking-wider text-[10px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showUnassignedOnly}
                    onChange={(e) => setShowUnassignedOnly(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 rounded border-2 border-slate-900 focus:ring-indigo-500 cursor-pointer"
                  />
                  Chưa phân công ({items.filter(i => i.giangVien === 'Chưa phân công').length})
                </label>
              </div>
            </div>

            {/* Form to Add Custom Subject (Collapsible) */}
            {showAddRowForm && (
              <form onSubmit={handleAddRowSubmit} className="bg-amber-50/50 p-5 rounded-2xl border-2 border-slate-900 mb-5 text-xs space-y-4 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]">
                <p className="font-black text-slate-900 uppercase tracking-wider text-xs flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-indigo-600 stroke-[3px]" />
                  Thêm Lớp & Môn Học Mới
                </p>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1 uppercase tracking-wider text-[9px]">Mã môn (ví dụ COMP1842)</label>
                    <input
                      type="text"
                      required
                      placeholder="Mã môn"
                      value={newMon}
                      onChange={(e) => setNewMon(e.target.value)}
                      className="w-full bg-white px-3 py-2 rounded-lg border-2 border-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-slate-700 font-bold mb-1 uppercase tracking-wider text-[9px]">Tên môn học</label>
                    <input
                      type="text"
                      required
                      placeholder="Tên môn học đầy đủ"
                      value={newTenMon}
                      onChange={(e) => setNewTenMon(e.target.value)}
                      className="w-full bg-white px-3 py-2 rounded-lg border-2 border-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-bold mb-1 uppercase tracking-wider text-[9px]">Lớp học (ví dụ CO1303)</label>
                    <input
                      type="text"
                      required
                      placeholder="Tên lớp"
                      value={newLop}
                      onChange={(e) => setNewLop(e.target.value)}
                      className="w-full bg-white px-3 py-2 rounded-lg border-2 border-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1 uppercase tracking-wider text-[9px]">Chuyên ngành</label>
                    <input
                      type="text"
                      placeholder="Chuyên ngành"
                      value={newChuyenNganh}
                      onChange={(e) => setNewChuyenNganh(e.target.value)}
                      className="w-full bg-white px-3 py-2 rounded-lg border-2 border-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-bold mb-1 uppercase tracking-wider text-[9px]">Số sinh viên</label>
                    <input
                      type="number"
                      value={newSoSinhVien}
                      onChange={(e) => setNewSoSinhVien(parseInt(e.target.value, 10) || 0)}
                      className="w-full bg-white px-3 py-2 rounded-lg border-2 border-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-bold mb-1 uppercase tracking-wider text-[9px]">Part</label>
                    <input
                      type="text"
                      value={newPart}
                      onChange={(e) => setNewPart(e.target.value)}
                      className="w-full bg-white px-3 py-2 rounded-lg border-2 border-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-bold mb-1 uppercase tracking-wider text-[9px]">Số giờ AP</label>
                    <input
                      type="number"
                      value={newSoGio}
                      onChange={(e) => setNewSoGio(parseInt(e.target.value, 10) || 0)}
                      className="w-full bg-white px-3 py-2 rounded-lg border-2 border-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-bold mb-1 uppercase tracking-wider text-[9px]">Giảng viên mặc định</label>
                    <select
                      value={newGiangVien}
                      onChange={(e) => setNewGiangVien(e.target.value)}
                      className="w-full bg-white px-3 py-2 rounded-lg border-2 border-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800"
                    >
                      {allLecturers.map(gv => (
                        <option key={gv} value={gv}>{gv}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddRowForm(false)}
                    className="border-2 border-slate-900 hover:bg-slate-100 text-slate-700 px-3.5 py-2 rounded-xl font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Hủy bỏ
                  </button>
                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl border-2 border-slate-900 font-bold uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] cursor-pointer"
                  >
                    Thêm lớp mới
                  </button>
                </div>
              </form>
            )}

            {/* Table */}
            <div className="overflow-x-auto border-2 border-slate-900 rounded-2xl shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] bg-white">
              <table className="min-w-full divide-y-2 divide-slate-900 text-left text-xs text-slate-800">
                <thead className="bg-slate-100 text-slate-700 font-black uppercase tracking-wider border-b-2 border-slate-900">
                  <tr>
                    <th scope="col" className="py-3.5 px-4 font-black">Môn</th>
                    <th scope="col" className="py-3.5 px-4 font-black">Tên môn học</th>
                    <th scope="col" className="py-3.5 px-4 font-black">Lớp</th>
                    <th scope="col" className="py-3.5 px-3 text-center font-black">Giờ AP</th>
                    <th scope="col" className="py-3.5 px-4 font-black">Giảng viên</th>
                    <th scope="col" className="py-3.5 px-3 text-center font-black">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredItems.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-500 font-bold uppercase tracking-wide">
                        Không tìm thấy lớp học nào khớp với bộ lọc.
                      </td>
                    </tr>
                  ) : (
                    filteredItems.map((item) => {
                      const isUnassigned = item.giangVien === 'Chưa phân công';
                      return (
                        <tr key={item.id} className="hover:bg-indigo-50/20 transition-colors">
                          <td className="py-3 px-4 font-black text-indigo-700 whitespace-nowrap text-xs">
                            {item.mon}
                          </td>
                          <td className="py-3 px-4 max-w-xs" title={item.tenMon}>
                            <p className="font-extrabold text-slate-900 truncate text-xs">{item.tenMon}</p>
                            {item.chuyenNganh && (
                              <span className="text-[9px] font-extrabold text-slate-600 bg-slate-200/60 border border-slate-300 px-1.5 py-0.5 rounded uppercase mt-0.5 inline-block">
                                {item.chuyenNganh}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 font-bold text-slate-700 whitespace-nowrap">
                            {item.lop}
                          </td>
                          <td className="py-3 px-3 text-center font-mono font-bold text-slate-800">
                            {item.soGio}
                          </td>
                          <td className="py-2 px-4 whitespace-nowrap">
                            <select
                              value={item.giangVien}
                              onChange={(e) => onChangeLecturer(item.id, e.target.value)}
                              className={`px-3 py-2 rounded-xl border-2 text-xs font-black uppercase tracking-wide focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full max-w-[170px] transition cursor-pointer ${
                                isUnassigned 
                                  ? 'bg-amber-100 border-amber-400 text-amber-900' 
                                  : 'bg-indigo-50 border-indigo-300 text-indigo-900'
                              }`}
                            >
                              {allLecturers.map(gv => (
                                <option key={gv} value={gv}>
                                  {gv}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-2 px-3 text-center whitespace-nowrap">
                            <button
                              onClick={() => {
                                if (confirm(`Bạn có chắc muốn xóa lớp môn ${item.mon} của lớp ${item.lop}?`)) {
                                  onDeleteItem(item.id);
                                }
                              }}
                              className="text-slate-400 hover:text-red-600 p-2 rounded-lg border border-transparent hover:border-slate-300 hover:bg-slate-100 transition inline-flex items-center justify-center cursor-pointer"
                              title="Xóa lớp học"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Thêm giảng viên mới */}
      {showAddLecturerModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full border-4 border-slate-900 shadow-[8px_8px_0px_0px_rgba(15,23,42,1)] text-xs space-y-4">
            <div>
              <h3 className="font-black text-base uppercase tracking-wider text-slate-900">Thêm Giảng Viên Mới</h3>
              <p className="text-slate-500 font-medium mt-1 leading-relaxed">Nhập tên đăng nhập hoặc tên viết tắt của giảng viên (ví dụ: longndt2).</p>
            </div>
            
            <form onSubmit={handleAddLecturerSubmit} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Tên giảng viên (viết liền không dấu)"
                value={newLecturerName}
                onChange={(e) => setNewLecturerName(e.target.value.trim())}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-900 text-slate-900 placeholder-slate-400 font-extrabold focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs uppercase"
                autoFocus
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setNewLecturerName('');
                    setShowAddLecturerModal(false);
                  }}
                  className="border-2 border-slate-900 hover:bg-slate-100 text-slate-700 px-4 py-2 rounded-xl font-bold uppercase tracking-wider cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl border-2 border-slate-900 font-bold uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] cursor-pointer"
                >
                  Xác nhận thêm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
