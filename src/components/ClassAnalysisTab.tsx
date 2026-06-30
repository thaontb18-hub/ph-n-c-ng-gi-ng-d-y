import React, { useMemo, useState } from 'react';
import { ScheduleItem, ClassStats } from '../types';
import { 
  AlertTriangle, 
  Search, 
  Filter, 
  Users, 
  BookOpen, 
  Clock, 
  HelpCircle,
  AlertCircle,
  CheckCircle,
  Info
} from 'lucide-react';

interface ClassAnalysisTabProps {
  items: ScheduleItem[];
}

export default function ClassAnalysisTab({ items }: ClassAnalysisTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDuplicateOnly, setFilterDuplicateOnly] = useState(false);

  // Compute stats per class
  const classStatsList = useMemo(() => {
    const classMap: { [name: string]: { studentCount: number; totalHours: number; courses: { code: string; name: string; lecturer: string; hours: number }[] } } = {};

    items.forEach(item => {
      const cls = item.lop.trim();
      if (!cls) return;

      if (!classMap[cls]) {
        classMap[cls] = {
          studentCount: 0,
          totalHours: 0,
          courses: []
        };
      }

      // Max student count among courses as standard representation or sum (let's show students per course or standard class students)
      // Usually, student count is per class-course, let's keep the maximum or sum
      classMap[cls].studentCount = Math.max(classMap[cls].studentCount, item.soSinhVien);
      classMap[cls].totalHours += item.soGio;
      
      classMap[cls].courses.push({
        code: item.mon,
        name: item.tenMon,
        lecturer: item.giangVien,
        hours: item.soGio
      });
    });

    return Object.entries(classMap).map(([className, data]) => {
      // Find duplicate lecturers for this class
      const lecturerCourses: { [name: string]: string[] } = {};
      data.courses.forEach(c => {
        const gv = c.lecturer;
        if (gv && gv !== 'Chưa phân công') {
          if (!lecturerCourses[gv]) {
            lecturerCourses[gv] = [];
          }
          lecturerCourses[gv].push(c.code);
        }
      });

      const duplicateLecturers = Object.entries(lecturerCourses)
        .filter(([_, courses]) => courses.length >= 2)
        .map(([name, courses]) => ({
          lecturerName: name,
          courses
        }));

      return {
        className,
        studentCount: data.studentCount,
        totalHours: data.totalHours,
        courses: data.courses,
        duplicateLecturers
      };
    }).sort((a, b) => b.duplicateLecturers.length - a.duplicateLecturers.length || a.className.localeCompare(b.className));
  }, [items]);

  // Aggregate duplicate warnings
  const classesWithDuplicates = useMemo(() => {
    return classStatsList.filter(c => c.duplicateLecturers.length > 0);
  }, [classStatsList]);

  // Filtered classes based on search and filters
  const filteredClasses = useMemo(() => {
    return classStatsList.filter(c => {
      const matchSearch = c.className.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.courses.some(co => co.code.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                               co.lecturer.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchDuplicate = !filterDuplicateOnly || c.duplicateLecturers.length > 0;
      return matchSearch && matchDuplicate;
    });
  }, [classStatsList, searchTerm, filterDuplicateOnly]);

  if (classStatsList.length === 0) {
    return (
      <div className="bg-white p-12 rounded-2xl border-2 border-slate-900 text-center text-slate-500 max-w-lg mx-auto shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]">
        <Info className="w-12 h-12 text-indigo-500 mx-auto mb-4 stroke-[2.5]" />
        <p className="font-black text-slate-900 uppercase tracking-wide text-sm mb-2">Chưa có dữ liệu lớp học</p>
        <p className="text-xs font-semibold leading-relaxed">Hãy tải tệp phân công lịch dạy để thực hiện kiểm tra lặp giảng viên.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Dynamic Security/Audit Banner */}
      <div className={`p-6 rounded-2xl border-2 border-slate-900 flex items-start gap-4 transition-all duration-300 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] ${
        classesWithDuplicates.length > 0 
          ? 'bg-amber-50 text-slate-900' 
          : 'bg-emerald-50 text-slate-900'
      }`} id="class-audit-banner">
        <div className={`p-3 rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] shrink-0 ${
          classesWithDuplicates.length > 0 ? 'bg-white text-amber-600' : 'bg-white text-emerald-600'
        }`}>
          {classesWithDuplicates.length > 0 ? <AlertTriangle className="w-6 h-6 stroke-[2.5]" /> : <CheckCircle className="w-6 h-6 stroke-[2.5]" />}
        </div>
        <div className="space-y-1 text-xs">
          <h4 className="font-black uppercase tracking-wider text-sm text-slate-900">
            {classesWithDuplicates.length > 0 
              ? `Phát hiện ${classesWithDuplicates.length} lớp học có giảng viên trùng lặp` 
              : 'Hệ thống an toàn - Không có giảng viên trùng lặp'
            }
          </h4>
          <p className="text-slate-800 leading-relaxed font-semibold">
            {classesWithDuplicates.length > 0 
              ? 'Một số lớp học đang được phân công cùng một giảng viên giảng dạy cho 2 hoặc nhiều môn học khác nhau trong kỳ này. Trưởng bộ môn nên rà soát lại để đảm bảo tính đa dạng và tối ưu hóa thời gian giảng dạy của thầy cô.' 
              : 'Tất cả các lớp học đều được phân bổ giảng viên đa dạng. Không có trường hợp nào một thầy cô phải đứng lớp dạy nhiều môn học khác nhau cho cùng một lớp học trong học kỳ này.'
            }
          </p>
        </div>
      </div>

      {/* Global Duplicate Summary Details */}
      {classesWithDuplicates.length > 0 && (
        <div className="bg-rose-50/50 p-6 rounded-2xl border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] space-y-4" id="duplicate-details">
          <h4 className="text-xs font-black text-rose-700 uppercase tracking-wider flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 stroke-[2.5]" />
            Chi tiết các trường hợp lặp giảng viên
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {classesWithDuplicates.map(cls => (
              <div key={cls.className} className="bg-white p-4 rounded-xl border-2 border-slate-900 text-xs shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                <span className="font-black text-slate-900 text-sm block mb-2 uppercase tracking-wide">Lớp {cls.className}</span>
                <ul className="space-y-2 text-slate-700 font-semibold">
                  {cls.duplicateLecturers.map(dl => (
                    <li key={dl.lecturerName} className="flex items-start gap-1">
                      <span className="text-rose-500 font-black shrink-0">·</span>
                      <span>
                        Giảng viên <strong className="text-rose-700 font-black">{dl.lecturerName}</strong> dạy {dl.courses.length} môn: <strong>{dl.courses.join(', ')}</strong>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-5 rounded-2xl border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-2">
          <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider">Xem Chi Tiết Từng Lớp Học</h3>
          <span className="px-3 py-1 text-[10px] bg-indigo-100 text-indigo-900 border-2 border-slate-900 rounded-full font-black uppercase">
            {filteredClasses.length} lớp
          </span>
        </div>

        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4">
          {/* Checkbox to filter duplicate only */}
          <label className="flex items-center gap-2 text-xs font-black text-slate-700 cursor-pointer select-none uppercase tracking-wide">
            <input
              type="checkbox"
              checked={filterDuplicateOnly}
              onChange={(e) => setFilterDuplicateOnly(e.target.checked)}
              className="w-4 h-4 text-indigo-600 rounded border-2 border-slate-900 focus:ring-indigo-500 cursor-pointer"
            />
            Chỉ hiển thị lớp trùng lặp giảng viên
          </label>

          {/* Search Box */}
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3 stroke-[2.5]" />
            <input
              type="text"
              placeholder="TÌM TÊN LỚP, GIẢNG VIÊN..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 pl-9 pr-3 py-2 rounded-lg border-2 border-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs text-slate-800 placeholder-slate-400 font-extrabold uppercase"
            />
          </div>
        </div>
      </div>

      {/* Class Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="class-grid">
        {filteredClasses.length === 0 ? (
          <div className="col-span-full bg-white p-12 text-center text-slate-500 font-bold uppercase rounded-xl border-2 border-dashed border-slate-300">
            Không tìm thấy lớp học nào thỏa mãn điều kiện bộ lọc.
          </div>
        ) : (
          filteredClasses.map(cls => {
            const hasDuplicate = cls.duplicateLecturers.length > 0;
            return (
              <div 
                key={cls.className} 
                className={`rounded-2xl border-2 border-slate-900 bg-white overflow-hidden flex flex-col justify-between transition-all duration-300 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] hover:translate-x-0.5 hover:translate-y-0.5`}
              >
                {/* Card Header */}
                <div className={`p-4 border-b-2 border-slate-900 flex items-center justify-between ${
                  hasDuplicate ? 'bg-amber-100/50' : 'bg-slate-50'
                }`}>
                  <div>
                    <h4 className="font-black text-slate-950 text-base flex items-center gap-2 uppercase tracking-wide">
                      Lớp {cls.className}
                    </h4>
                    <p className="text-[10px] text-slate-500 mt-0.5 font-bold uppercase tracking-wider">Quy mô: {cls.studentCount} sinh viên</p>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-black text-xs text-slate-900 block">{cls.totalHours}G AP</span>
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">{cls.courses.length} học phần</span>
                  </div>
                </div>

                {/* Card Body: Course list of class */}
                <div className="p-4 space-y-4 flex-1 bg-white">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Môn học kỳ học</span>
                  
                  {hasDuplicate && (
                    <div className="bg-amber-50 p-3 rounded-xl border-2 border-slate-900 text-[10px] text-slate-900 font-bold space-y-1.5 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]">
                      {cls.duplicateLecturers.map(dl => (
                        <p key={dl.lecturerName} className="flex items-start gap-1">
                          <span className="text-amber-500 font-black text-xs leading-none shrink-0">⚠️</span>
                          <span>
                            Giảng viên <strong className="text-slate-950 font-black">{dl.lecturerName}</strong> dạy các môn {dl.courses.join(' & ')} tại lớp này.
                          </span>
                        </p>
                      ))}
                    </div>
                  )}

                  <div className="space-y-3">
                    {cls.courses.map((course, idx) => {
                      const isLapped = cls.duplicateLecturers.some(dl => dl.courses.includes(course.code));
                      const isUnassigned = course.lecturer === 'Chưa phân công';
                      return (
                        <div 
                          key={`${course.code}-${idx}`} 
                          className={`p-3 rounded-xl border-2 border-slate-900 text-xs flex items-center justify-between transition-colors shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] ${
                            isUnassigned
                              ? 'bg-red-50 text-slate-800'
                              : isLapped 
                              ? 'bg-amber-50 text-slate-800' 
                              : 'bg-indigo-50/30 text-slate-800'
                          }`}
                        >
                          <div className="space-y-0.5 max-w-[70%]">
                            <span className="font-black text-indigo-700 block leading-none">{course.code}</span>
                            <span className="text-[11px] text-slate-800 font-extrabold block truncate" title={course.name}>
                              {course.name.split('\n')[0]}
                            </span>
                          </div>
                          
                          <div className="text-right shrink-0">
                            <span className={`font-black block px-2 py-0.5 rounded border border-slate-900 text-[9px] uppercase ${
                              isUnassigned 
                                ? 'bg-red-100 text-red-800' 
                                : isLapped 
                                ? 'bg-amber-100 text-amber-900' 
                                : 'bg-white text-slate-800'
                            }`}>
                              {course.lecturer}
                            </span>
                            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block mt-1">{course.hours} giờ</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
