import { useEffect, useMemo, useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { supabase } from '../../config/supabase';

type Props = {
  selectedYear: string;
  lockedCenterId?: string;
};

type StudentReport = {
  id: string;
  name: string;
  grade: string;
  avgScore: number;
  attendanceRate: number;
  reportGrade: 'A' | 'B' | 'C' | 'D';
};

export default function GradeReportsTab({ selectedYear, lockedCenterId }: Props) {
  const [centers, setCenters] = useState<any[]>([]);
  const [selectedCenter, setSelectedCenter] = useState(lockedCenterId || '');
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState<StudentReport[]>([]);

  const loadReports = async (centerId: string) => {
    if (!centerId) {
      setReports([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [studentsRes, testsRes, sessionsRes] = await Promise.all([
        supabase.from('students').select('id, name, grade').eq('center_id', centerId),
        supabase
          .from('test_results')
          .select('student_id, score, out_of_marks')
          .eq('center_id', centerId)
          .eq('program_year', selectedYear),
        supabase
          .from('attendance_sessions')
          .select('id, student_attendance_records(student_id, is_present)')
          .eq('center_id', centerId),
      ]);

      if (studentsRes.error) throw studentsRes.error;
      if (testsRes.error) throw testsRes.error;
      if (sessionsRes.error) throw sessionsRes.error;

      const students = studentsRes.data || [];
      const tests = testsRes.data || [];
      const sessions = sessionsRes.data || [];

      const testMap = new Map<string, { totalPct: number; count: number }>();
      for (const item of tests) {
        const pct = Number(item.out_of_marks) > 0 ? (Number(item.score) / Number(item.out_of_marks)) * 100 : 0;
        const prev = testMap.get(item.student_id) || { totalPct: 0, count: 0 };
        testMap.set(item.student_id, { totalPct: prev.totalPct + pct, count: prev.count + 1 });
      }

      const attendanceMap = new Map<string, { present: number; total: number }>();
      for (const session of sessions) {
        for (const record of session.student_attendance_records || []) {
          const prev = attendanceMap.get(record.student_id) || { present: 0, total: 0 };
          attendanceMap.set(record.student_id, {
            present: prev.present + (record.is_present ? 1 : 0),
            total: prev.total + 1,
          });
        }
      }

      const computed = students.map((student) => {
        const t = testMap.get(student.id) || { totalPct: 0, count: 0 };
        const a = attendanceMap.get(student.id) || { present: 0, total: 0 };
        const avgScore = t.count > 0 ? t.totalPct / t.count : 0;
        const attendanceRate = a.total > 0 ? (a.present / a.total) * 100 : 0;
        const blended = avgScore * 0.8 + attendanceRate * 0.2;
        const reportGrade = blended >= 80 ? 'A' : blended >= 70 ? 'B' : blended >= 55 ? 'C' : 'D';

        return {
          id: student.id,
          name: student.name,
          grade: student.grade,
          avgScore,
          attendanceRate,
          reportGrade,
        } satisfies StudentReport;
      });

      setReports(computed);
    } catch (error) {
      console.error('Error loading grade reports:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const load = async () => {
      try {
        let query = supabase.from('centers').select('id, name, location').eq('program_year', selectedYear);
        if (lockedCenterId) query = query.eq('id', lockedCenterId);
        const { data, error } = await query.order('name', { ascending: true });
        if (error) throw error;
        const list = data || [];
        setCenters(list);
        const centerId = lockedCenterId || list[0]?.id || '';
        setSelectedCenter(centerId);
        await loadReports(centerId);
      } catch (error) {
        console.error('Error loading centers for reports:', error);
        setLoading(false);
      }
    };

    load();
  }, [selectedYear, lockedCenterId]);

  const summary = useMemo(() => {
    if (!reports.length) return { avg: 0, aCount: 0, atRisk: 0 };
    const avg = reports.reduce((sum, item) => sum + item.avgScore, 0) / reports.length;
    const aCount = reports.filter((item) => item.reportGrade === 'A').length;
    const atRisk = reports.filter((item) => item.reportGrade === 'D').length;
    return { avg, aCount, atRisk };
  }, [reports]);

  const downloadCsv = () => {
    if (!reports.length) return;
    const header = 'Student,Grade,Average Score %,Attendance %,Report Grade';
    const rows = reports.map((r) =>
      [r.name, r.grade, r.avgScore.toFixed(2), r.attendanceRate.toFixed(2), r.reportGrade]
        .map((value) => `"${String(value).replaceAll('"', '""')}"`)
        .join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `grade-reports-${selectedYear}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="grid md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-2">Center</label>
            <select
              value={selectedCenter}
              onChange={(e) => {
                const next = e.target.value;
                setSelectedCenter(next);
                loadReports(next);
              }}
              disabled={!!lockedCenterId}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm"
            >
              {centers.map((center) => (
                <option key={center.id} value={center.id}>
                  {center.name} ({center.location})
                </option>
              ))}
            </select>
          </div>
          <div className="rounded-xl bg-gray-50 p-3 text-sm text-gray-600">
            Average score: <span className="font-bold text-gray-900">{summary.avg.toFixed(1)}%</span>
          </div>
          <button
            onClick={downloadCsv}
            disabled={!reports.length}
            className="h-[42px] inline-flex items-center justify-center gap-2 bg-[#0D1B2A] text-white rounded-lg text-sm font-semibold hover:bg-[#1a2d45] disabled:opacity-50"
          >
            <Download className="w-4 h-4" /> Download CSV
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
          <div className="text-sm text-gray-500">Students with A</div>
          <div className="text-2xl font-black text-gray-900">{summary.aCount}</div>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
          <div className="text-sm text-gray-500">At risk (D)</div>
          <div className="text-2xl font-black text-red-600">{summary.atRisk}</div>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
          <div className="text-sm text-gray-500">Total Reports</div>
          <div className="text-2xl font-black text-gray-900">{reports.length}</div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-10 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#F4A228]" />
          </div>
        ) : reports.length === 0 ? (
          <p className="p-8 text-center text-sm text-gray-500">No reports available. Add test results first.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="text-left p-3 font-semibold">Student</th>
                  <th className="text-left p-3 font-semibold">Grade</th>
                  <th className="text-left p-3 font-semibold">Avg Score</th>
                  <th className="text-left p-3 font-semibold">Attendance</th>
                  <th className="text-left p-3 font-semibold">Report Grade</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => (
                  <tr key={report.id} className="border-t border-gray-100">
                    <td className="p-3 font-medium">{report.name}</td>
                    <td className="p-3">{report.grade}</td>
                    <td className="p-3">{report.avgScore.toFixed(1)}%</td>
                    <td className="p-3">{report.attendanceRate.toFixed(1)}%</td>
                    <td className="p-3">
                      <span className="px-2 py-1 rounded-full text-xs font-bold bg-[#0D1B2A]/10 text-[#0D1B2A]">
                        {report.reportGrade}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
