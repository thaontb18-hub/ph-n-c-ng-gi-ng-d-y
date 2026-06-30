import React, { useMemo, useState } from 'react';
import { ScheduleItem, SubjectStats } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  Legend
} from 'recharts';
import { 
  BookOpen, 
  Users, 
  GraduationCap, 
  ArrowUpRight, 
  ArrowDownRight, 
  TrendingUp, 
  Search,
  Filter,
  CheckCircle2,
  Info
} from 'lucide-react';

interface SubjectAnalysisTabProps {
  items: ScheduleItem[];
}

export default function SubjectAnalysisTab({ items }: SubjectAnalysisTabProps) {
  const [searchTerm, setSearchTerm] = useState('');

  // Process subject statistics
  const subjectStatsList = useMemo(() => {
    const statsMap: { [code: string]: { name: string; students: number; classes: Set<string>; lecturers: Set<string> } } = {};

    items.forEach(item => {
      const code = item.mon.trim();
      const name = item.tenMon.trim();
      const students = item.soSinhVien;
      const cls = item.lop.trim();
      const lecturer = item.giangVien.trim();

      if (!statsMap[code]) {
        statsMap[code] = {
          name,
          students: 0,
          classes: new Set<string>(),
          lecturers: new Set<string>()
        };
      }

      statsMap[code].students += students;
      if (cls) statsMap[code].classes.add(cls);
      if (lecturer && lecturer !== 'Chưa phân công') {
        statsMap[code].lecturers.add(lecturer);
      }
    });

    return Object.entries(statsMap).map(([code, data]) => ({
      code,
      name: data.name,
      totalStudents: data.students,
      classCount: data.classes.size,
      lecturersCount: data.lecturers.size,
      lecturerNames: Array.from(data.lecturers)
    })).sort((a, b) => b.totalStudents - a.totalStudents);
  }, [items]);

  // Determine which subjects have the most and least lecturers teaching
  const lecturerCountAnalysis = useMemo(() => {
    if (subjectStatsList.length === 0) return { max: [], min: [] };

    // Filter out subjects with no class/assigned lecturers to make analysis accurate
    // But keep standard calculation
    let maxCount = -1;
    let minCount = Infinity;

    subjectStatsList.forEach(subj => {
      const count = subj.lecturersCount;
      if (count > maxCount) maxCount = count;
      if (count < minCount) minCount = count;
    });

    const maxSubjects = subjectStatsList.filter(s => s.lecturersCount === maxCount && maxCount > 0);
    const minSubjects = subjectStatsList.filter(s => s.lecturersCount === minCount);

    return {
      maxCount,
      minCount,
      max: maxSubjects,
      min: minSubjects
    };
  }, [subjectStatsList]);

  // Filtered list based on search
  const filteredSubjects = useMemo(() => {
    return subjectStatsList.filter(s => 
      s.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.lecturerNames.some(l => l.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [subjectStatsList, searchTerm]);

  // Total Students aggregate
  const totalStudentsOverall = useMemo(() => {
    return subjectStatsList.reduce((sum, s) => sum + s.totalStudents, 0);
  }, [subjectStatsList]);

  if (subjectStatsList.length === 0) {
    return (
      <div className="bg-white p-12 rounded-2xl border-2 border-slate-900 text-center text-slate-500 max-w-lg mx-auto shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]">
        <Info className="w-12 h-12 text-indigo-500 mx-auto mb-4 stroke-[2.5]" />
        <p className="font-black text-slate-900 uppercase tracking-wide text-sm mb-2">Chưa có dữ liệu môn học</p>
        <p className="text-xs font-semibold leading-relaxed">Tải tệp CSV phân công giảng dạy để xem báo cáo phân tích.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Dynamic Key Insight Panels (Most & Least Lecturers) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5" id="subject-insights">
        {/* Most Lecturers Taught */}
        <div className="bg-white p-6 rounded-2xl border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 bg-emerald-50 text-emerald-500 rounded-bl-2xl border-l-2 border-b-2 border-slate-900">
            <ArrowUpRight className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div className="space-y-2 pr-12">
            <span className="px-2.5 py-1 text-[10px] font-black text-emerald-800 bg-emerald-50 rounded-full inline-block border border-emerald-300 uppercase tracking-wider">
              Nhiều GV dạy nhất ({lecturerCountAnalysis.maxCount} GV)
            </span>
            <h4 className="text-sm font-black text-slate-900 pt-1 uppercase tracking-wider leading-snug">
              {lecturerCountAnalysis.max.length > 0 
                ? lecturerCountAnalysis.max.map(s => `${s.code} (${s.name.split('\n')[0]})`).join(', ')
                : 'Chưa xác định'
              }
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed font-semibold">
              Môn học có mức độ chia sẻ chuyên môn cao nhất, nhiều thầy cô cùng tham gia đứng lớp, thuận lợi cho việc sinh hoạt học thuật và đồng bộ chất lượng giảng dạy.
            </p>
          </div>
          {lecturerCountAnalysis.max.length > 0 && (
            <div className="mt-4 pt-3 border-t-2 border-slate-100 flex flex-wrap gap-1.5 text-[10px] items-center">
              <span className="text-slate-500 font-extrabold uppercase mr-1">Giảng viên tham gia:</span>
              {lecturerCountAnalysis.max[0].lecturerNames.map(name => (
                <span key={name} className="px-2 py-0.5 bg-indigo-50 text-indigo-900 font-black rounded border border-indigo-200 uppercase">
                  {name}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Least Lecturers Taught */}
        <div className="bg-white p-6 rounded-2xl border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 bg-amber-50 text-amber-500 rounded-bl-2xl border-l-2 border-b-2 border-slate-900">
            <ArrowDownRight className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div className="space-y-2 pr-12">
            <span className="px-2.5 py-1 text-[10px] font-black text-amber-800 bg-amber-50 rounded-full inline-block border border-amber-300 uppercase tracking-wider">
              Ít GV dạy nhất ({lecturerCountAnalysis.minCount} GV)
            </span>
            <h4 className="text-sm font-black text-slate-900 pt-1 uppercase tracking-wider leading-snug">
              {lecturerCountAnalysis.min.length > 0
                ? lecturerCountAnalysis.min.slice(0, 3).map(s => `${s.code} (${s.name.split('\n')[0]})`).join(', ') + (lecturerCountAnalysis.min.length > 3 ? '...' : '')
                : 'Chưa xác định'
              }
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed font-semibold">
              Môn học mang tính chuyên sâu hoặc chưa được phân bổ tối ưu, chỉ có {lecturerCountAnalysis.minCount} thầy cô phụ trách đứng lớp. Cần lưu ý chuẩn bị nhân sự dự phòng tránh quá tải.
            </p>
          </div>
          {lecturerCountAnalysis.min.length > 0 && lecturerCountAnalysis.min[0].lecturerNames.length > 0 && (
            <div className="mt-4 pt-3 border-t-2 border-slate-100 flex flex-wrap gap-1.5 text-[10px] items-center">
              <span className="text-slate-500 font-extrabold uppercase mr-1">Giảng viên duy nhất:</span>
              {lecturerCountAnalysis.min[0].lecturerNames.map(name => (
                <span key={name} className="px-2 py-0.5 bg-amber-50 text-amber-900 font-black rounded border border-amber-200 uppercase">
                  {name}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Two-Pane Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart A: Total Students per Subject */}
        <div className="bg-white p-5 rounded-2xl border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]" id="chart-subject-students">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg border-2 border-slate-900 shadow-[1.5px_1.5px_0px_0px_rgba(15,23,42,1)]">
              <Users className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="font-black text-slate-900 text-xs uppercase tracking-wider">Tổng số sinh viên học từng môn</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Quy mô học viên của bộ môn học kỳ này</p>
            </div>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectStatsList.slice(0, 10)} margin={{ top: 10, right: 10, left: -10, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="code" stroke="#1E293B" fontSize={10} tick={{ fontWeight: 800 }} tickLine={false} />
                <YAxis stroke="#1E293B" fontSize={10} tick={{ fontWeight: 600 }} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#1E293B', color: '#F8FAFC', borderRadius: '8px', border: 'none', fontSize: '12px' }} />
                <Bar dataKey="totalStudents" fill="#6366F1" radius={[2, 2, 0, 0]} name="Tổng số SV" stroke="#0f172a" strokeWidth={1.5}>
                  {subjectStatsList.slice(0, 10).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#4F46E5' : '#818CF8'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart B: Lecturer distribution per Subject */}
        <div className="bg-white p-5 rounded-2xl border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]" id="chart-subject-lecturers">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg border-2 border-slate-900 shadow-[1.5px_1.5px_0px_0px_rgba(15,23,42,1)]">
              <GraduationCap className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="font-black text-slate-900 text-xs uppercase tracking-wider">Số giảng viên giảng dạy từng môn</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Mức độ phân bổ nhân sự cho từng học phần</p>
            </div>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectStatsList.slice(0, 10)} margin={{ top: 10, right: 10, left: -10, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="code" stroke="#1E293B" fontSize={10} tick={{ fontWeight: 800 }} tickLine={false} />
                <YAxis stroke="#1E293B" fontSize={10} tick={{ fontWeight: 600 }} tickLine={false} interval={1} />
                <Tooltip contentStyle={{ backgroundColor: '#1E293B', color: '#F8FAFC', borderRadius: '8px', border: 'none', fontSize: '12px' }} />
                <Bar dataKey="lecturersCount" fill="#10B981" radius={[2, 2, 0, 0]} name="Số GV giảng dạy" stroke="#0f172a" strokeWidth={1.5}>
                  {subjectStatsList.slice(0, 10).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.lecturersCount <= 1 ? '#F59E0B' : '#10B981'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Subject Statistics Detailed Table */}
      <div className="bg-white p-5 rounded-2xl border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-5">
          <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider">Danh Sách & Thống Kê Học Phần Chi Tiết</h3>
          
          <div className="w-full md:w-72 relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3.5 stroke-[2.5]" />
            <input
              type="text"
              placeholder="TÌM THEO MÃ MÔN, TÊN MÔN..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 pl-9 pr-3 py-2 rounded-lg border-2 border-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs text-slate-800 placeholder-slate-400 font-extrabold uppercase"
            />
          </div>
        </div>

        <div className="overflow-x-auto border-2 border-slate-900 rounded-2xl shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] bg-white">
          <table className="min-w-full divide-y-2 divide-slate-900 text-xs text-left text-slate-800">
            <thead className="bg-slate-100 text-slate-700 font-black uppercase tracking-wider border-b-2 border-slate-900">
              <tr>
                <th scope="col" className="py-3.5 px-4 font-black">Mã môn</th>
                <th scope="col" className="py-3.5 px-4 font-black">Tên môn học</th>
                <th scope="col" className="py-3.5 px-4 text-center font-black">Tổng số SV</th>
                <th scope="col" className="py-3.5 px-4 text-center font-black">Số lớp</th>
                <th scope="col" className="py-3.5 px-4 text-center font-black">Số giảng viên dạy</th>
                <th scope="col" className="py-3.5 px-4 font-black">Danh sách giảng viên</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredSubjects.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500 font-bold uppercase tracking-wide">
                    Không tìm thấy môn học nào khớp với tìm kiếm.
                  </td>
                </tr>
              ) : (
                filteredSubjects.map(s => (
                  <tr key={s.code} className="hover:bg-indigo-50/10 transition-colors">
                    <td className="py-3 px-4 font-black text-indigo-700 text-xs">{s.code}</td>
                    <td className="py-3 px-4 font-extrabold text-slate-900 max-w-sm truncate text-xs" title={s.name}>
                      {s.name.split('\n')[0]}
                    </td>
                    <td className="py-3 px-4 text-center font-mono font-bold text-slate-800">{s.totalStudents}</td>
                    <td className="py-3 px-4 text-center font-bold text-slate-700">{s.classCount}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-block px-3 py-1 rounded-xl font-black text-[10px] uppercase border-2 ${
                        s.lecturersCount === 0 
                          ? 'bg-red-50 text-red-700 border-red-300'
                          : s.lecturersCount === 1
                          ? 'bg-amber-50 text-amber-800 border-amber-300'
                          : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                      }`}>
                        {s.lecturersCount} GV
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {s.lecturerNames.length === 0 ? (
                        <span className="text-amber-600 font-bold italic uppercase text-[10px]">Chưa phân công</span>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {s.lecturerNames.map(name => (
                            <span key={name} className="bg-slate-100 text-slate-800 border border-slate-300 px-2 py-0.5 rounded font-extrabold uppercase text-[10px]">
                              {name}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
