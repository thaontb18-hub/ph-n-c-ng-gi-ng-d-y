import React, { useMemo, useState } from 'react';
import { ScheduleItem } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { 
  BarChart3, 
  Clock, 
  Layers, 
  BookOpen, 
  Info,
  Sliders,
  UserCheck
} from 'lucide-react';

interface LecturerAnalysisTabProps {
  items: ScheduleItem[];
}

const PALETTE = [
  '#6366F1', // Indigo
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#06B6D4', // Cyan
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#F43F5E', // Rose
  '#3B82F6', // Blue
  '#14B8A6', // Teal
  '#EF4444', // Red
  '#64748B', // Slate
  '#F97316', // Orange
  '#A855F7', // Violet
  '#EAB308', // Yellow
  '#22C55E', // Green
  '#D946EF', // Fuchsia
];

export default function LecturerAnalysisTab({ items }: LecturerAnalysisTabProps) {
  const activeItems = useMemo(() => {
    return items.filter(item => item.giangVien && item.giangVien !== 'Chưa phân công');
  }, [items]);

  const uniqueLecturers = useMemo(() => {
    return Array.from(new Set(activeItems.map(item => item.giangVien))).sort();
  }, [activeItems]);

  const uniqueClasses = useMemo(() => {
    return Array.from(new Set(activeItems.map(item => item.lop))).sort();
  }, [activeItems]);

  const uniqueSubjects = useMemo(() => {
    return Array.from(new Set(activeItems.map(item => item.mon))).sort();
  }, [activeItems]);

  // Color Mapping for Classes & Subjects to maintain visual consistency
  const classColors = useMemo(() => {
    const map: { [cls: string]: string } = {};
    uniqueClasses.forEach((cls, idx) => {
      map[cls] = PALETTE[idx % PALETTE.length];
    });
    return map;
  }, [uniqueClasses]);

  const subjectColors = useMemo(() => {
    const map: { [subj: string]: string } = {};
    uniqueSubjects.forEach((subj, idx) => {
      map[subj] = PALETTE[(idx + 4) % PALETTE.length]; // offset to separate colors from classes
    });
    return map;
  }, [uniqueSubjects]);

  // 1. DATA: Tổng số giờ (Total hours) per lecturer, stacked by Lớp (Class)
  const hoursByClassData = useMemo(() => {
    return uniqueLecturers.map(lecturer => {
      const lecturerRow: any = { name: lecturer };
      
      // Initialize hours for all classes to 0
      uniqueClasses.forEach(cls => {
        lecturerRow[cls] = 0;
      });

      // Populate hours
      activeItems
        .filter(item => item.giangVien === lecturer)
        .forEach(item => {
          lecturerRow[item.lop] = (lecturerRow[item.lop] || 0) + item.soGio;
        });

      // Calculate total for sorting
      let total = 0;
      uniqueClasses.forEach(cls => {
        total += lecturerRow[cls];
      });
      lecturerRow.total = total;

      return lecturerRow;
    }).sort((a, b) => b.total - a.total);
  }, [uniqueLecturers, uniqueClasses, activeItems]);

  // 2. DATA: Tổng số lớp (Total classes) per lecturer, stacked by Môn học (Subject)
  const classesBySubjectData = useMemo(() => {
    return uniqueLecturers.map(lecturer => {
      const lecturerRow: any = { name: lecturer };
      
      // Initialize class counts for all subjects to 0
      uniqueSubjects.forEach(subj => {
        lecturerRow[subj] = 0;
      });

      // Populate count of classes (rows) taught
      activeItems
        .filter(item => item.giangVien === lecturer)
        .forEach(item => {
          lecturerRow[item.mon] = (lecturerRow[item.mon] || 0) + 1;
        });

      // Calculate total for sorting
      let total = 0;
      uniqueSubjects.forEach(subj => {
        total += lecturerRow[subj];
      });
      lecturerRow.total = total;

      return lecturerRow;
    }).sort((a, b) => b.total - a.total);
  }, [uniqueLecturers, uniqueSubjects, activeItems]);

  // 3. DATA: Tổng số môn (Total unique subjects) per lecturer, stacked by Lớp (Class)
  // Explanation: We count how many unique subjects a lecturer teaches to each class.
  const subjectsByClassData = useMemo(() => {
    return uniqueLecturers.map(lecturer => {
      const lecturerRow: any = { name: lecturer };
      
      // We will first collect sets of unique subjects per class for this lecturer
      const classSubjectSets: { [cls: string]: Set<string> } = {};
      uniqueClasses.forEach(cls => {
        classSubjectSets[cls] = new Set<string>();
        lecturerRow[cls] = 0;
      });

      // Populate unique subjects set
      activeItems
        .filter(item => item.giangVien === lecturer)
        .forEach(item => {
          if (classSubjectSets[item.lop]) {
            classSubjectSets[item.lop].add(item.mon);
          }
        });

      // Count the size of sets
      let totalUnique = 0;
      uniqueClasses.forEach(cls => {
        const count = classSubjectSets[cls].size;
        lecturerRow[cls] = count;
        totalUnique += count;
      });
      lecturerRow.total = totalUnique;

      return lecturerRow;
    }).sort((a, b) => b.total - a.total);
  }, [uniqueLecturers, uniqueClasses, activeItems]);

  if (activeItems.length === 0) {
    return (
      <div className="bg-white p-12 rounded-2xl border-2 border-slate-900 text-center text-slate-500 max-w-lg mx-auto shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]">
        <Info className="w-12 h-12 text-indigo-500 mx-auto mb-4 stroke-[2.5]" />
        <p className="font-black text-slate-900 uppercase tracking-wide text-sm mb-2">Chưa có dữ liệu phân công giảng dạy</p>
        <p className="text-xs font-semibold leading-relaxed">Vui lòng tải tệp CSV phân công hoặc thực hiện phân công giảng viên ở Tab Phân Công để xem phân tích số liệu.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Tab Introduction Banner */}
      <div className="bg-indigo-50/50 p-6 rounded-2xl border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] flex items-start gap-4">
        <div className="p-3 bg-white rounded-xl text-indigo-600 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] border-2 border-slate-900 shrink-0">
          <BarChart3 className="w-6 h-6 stroke-[2.5]" />
        </div>
        <div className="text-xs space-y-1">
          <h4 className="font-black text-slate-900 uppercase tracking-wider text-sm">Trực Quan Hóa Tải Giờ & Phân Công Giảng Viên</h4>
          <p className="text-slate-700 leading-relaxed font-semibold">
            Các biểu đồ xếp chồng bên dưới phân tích chi tiết định mức công việc của giảng viên. Mỗi phân đoạn trên cột biểu hiện cơ cấu lớp hoặc môn học mà giảng viên đó phụ trách, giúp bạn dễ dàng cân đối khối lượng và phát hiện sự mất cân bằng.
          </p>
        </div>
      </div>

      {/* Grid of Stacked Charts */}
      <div className="space-y-8">
        
        {/* CHART 1: Tổng số giờ theo giảng viên (Stacked by Class) */}
        <div className="bg-white p-6 rounded-2xl border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]" id="chart-hours-class">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
              <Clock className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider">Tổng số giờ giảng dạy (AP Hours)</h3>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-0.5">Phân rã theo lớp học (Mỗi màu sắc đại diện cho một Lớp)</p>
            </div>
          </div>
          
          <div className="h-[380px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={hoursByClassData}
                margin={{ top: 20, right: 30, left: 10, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#1E293B" fontSize={11} tick={{ fontWeight: 800, textTransform: 'uppercase' }} tickLine={false} />
                <YAxis stroke="#1E293B" fontSize={11} tick={{ fontWeight: 600 }} tickLine={false} label={{ value: 'Giờ AP', angle: -90, position: 'insideLeft', style: { fill: '#1E293B', fontSize: '11px', fontWeight: 'bold' } }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1E293B', color: '#F8FAFC', borderRadius: '8px', border: 'none', fontSize: '12px' }}
                  itemSorter={(item) => -(item.value as number)}
                />
                <Legend iconType="square" iconSize={10} wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', paddingTop: '10px' }} />
                {uniqueClasses.map((cls) => {
                  // Only render bars for classes that actually have data to keep legend somewhat clean
                  const hasData = hoursByClassData.some(d => d[cls] > 0);
                  if (!hasData) return null;
                  return (
                    <Bar 
                      key={cls} 
                      dataKey={cls} 
                      stackId="hoursStack" 
                      fill={classColors[cls]} 
                      stroke="#0f172a"
                      strokeWidth={1.5}
                      name={`Lớp ${cls}`}
                    />
                  );
                })}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 2: Tổng số lớp theo giảng viên (Stacked by Subject) */}
        <div className="bg-white p-6 rounded-2xl border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]" id="chart-classes-subject">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
              <Layers className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider">Tổng số lớp phụ trách</h3>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-0.5">Phân rã theo môn học (Mỗi màu sắc đại diện cho một Mã môn học)</p>
            </div>
          </div>

          <div className="h-[380px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={classesBySubjectData}
                margin={{ top: 20, right: 30, left: 10, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#1E293B" fontSize={11} tick={{ fontWeight: 800, textTransform: 'uppercase' }} tickLine={false} />
                <YAxis stroke="#1E293B" fontSize={11} tick={{ fontWeight: 600 }} tickLine={false} label={{ value: 'Số lớp dạy', angle: -90, position: 'insideLeft', style: { fill: '#1E293B', fontSize: '11px', fontWeight: 'bold' } }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1E293B', color: '#F8FAFC', borderRadius: '8px', border: 'none', fontSize: '12px' }}
                  itemSorter={(item) => -(item.value as number)}
                />
                <Legend iconType="square" iconSize={10} wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', paddingTop: '10px' }} />
                {uniqueSubjects.map((subj) => {
                  const hasData = classesBySubjectData.some(d => d[subj] > 0);
                  if (!hasData) return null;
                  return (
                    <Bar 
                      key={subj} 
                      dataKey={subj} 
                      stackId="classesStack" 
                      fill={subjectColors[subj]} 
                      stroke="#0f172a"
                      strokeWidth={1.5}
                      name={subj}
                    />
                  );
                })}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 3: Tổng số môn học theo giảng viên (Stacked by Class) */}
        <div className="bg-white p-6 rounded-2xl border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]" id="chart-subjects-class">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
              <BookOpen className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider">Tổng số môn học đứng lớp</h3>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-0.5">Phân rã theo các lớp khác nhau (Mỗi màu đại diện cho số môn dạy lớp đó)</p>
            </div>
          </div>

          <div className="h-[380px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={subjectsByClassData}
                margin={{ top: 20, right: 30, left: 10, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#1E293B" fontSize={11} tick={{ fontWeight: 800, textTransform: 'uppercase' }} tickLine={false} />
                <YAxis stroke="#1E293B" fontSize={11} tick={{ fontWeight: 600 }} tickLine={false} label={{ value: 'Số lượng môn học', angle: -90, position: 'insideLeft', style: { fill: '#1E293B', fontSize: '11px', fontWeight: 'bold' } }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1E293B', color: '#F8FAFC', borderRadius: '8px', border: 'none', fontSize: '12px' }}
                  itemSorter={(item) => -(item.value as number)}
                />
                <Legend iconType="square" iconSize={10} wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', paddingTop: '10px' }} />
                {uniqueClasses.map((cls) => {
                  const hasData = subjectsByClassData.some(d => d[cls] > 0);
                  if (!hasData) return null;
                  return (
                    <Bar 
                      key={cls} 
                      dataKey={cls} 
                      stackId="subjectsStack" 
                      fill={classColors[cls]} 
                      stroke="#0f172a"
                      strokeWidth={1.5}
                      name={`Lớp ${cls}`}
                    />
                  );
                })}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}
