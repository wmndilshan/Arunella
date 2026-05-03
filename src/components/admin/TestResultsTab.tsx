import { useEffect, useState } from 'react';
import { Loader2, PlusCircle, Trash2 } from 'lucide-react';
import { supabase } from '../../config/supabase';
import { useAuth } from '../../contexts/AuthContext';

type Props = {
  selectedYear: string;
  lockedCenterId?: string;
};

export default function TestResultsTab({ selectedYear, lockedCenterId }: Props) {
  const { userData } = useAuth();
  const [centers, setCenters] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedCenter, setSelectedCenter] = useState(lockedCenterId || '');
  const [form, setForm] = useState({
    testName: '',
    testDate: new Date().toISOString().slice(0, 10),
    outOfMarks: 100,
    studentId: '',
    score: 0,
  });

  const fetchData = async (centerId: string) => {
    if (!centerId) {
      setResults([]);
      setStudents([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [studentsRes, resultsRes] = await Promise.all([
        supabase
          .from('students')
          .select('id, name, grade')
          .eq('center_id', centerId)
          .order('name', { ascending: true }),
        supabase
          .from('test_results')
          .select('id, test_name, test_date, score, out_of_marks, student_id, students(name, grade)')
          .eq('center_id', centerId)
          .eq('program_year', selectedYear)
          .order('test_date', { ascending: false }),
      ]);

      if (studentsRes.error) throw studentsRes.error;
      if (resultsRes.error) throw resultsRes.error;

      setStudents(studentsRes.data || []);
      setResults(resultsRes.data || []);
      setForm((prev) => ({
        ...prev,
        studentId: (studentsRes.data && studentsRes.data[0]?.id) || '',
      }));
    } catch (error) {
      console.error('Error loading test results:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchCenters = async () => {
      try {
        let query = supabase.from('centers').select('id, name, location').eq('program_year', selectedYear);
        if (lockedCenterId) query = query.eq('id', lockedCenterId);
        const { data, error } = await query.order('name', { ascending: true });
        if (error) throw error;
        const centerList = data || [];
        setCenters(centerList);
        const centerId = lockedCenterId || centerList[0]?.id || '';
        setSelectedCenter(centerId);
        await fetchData(centerId);
      } catch (error) {
        console.error('Error loading centers:', error);
        setLoading(false);
      }
    };

    fetchCenters();
  }, [selectedYear, lockedCenterId]);

  const handleAddResult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCenter || !form.studentId || !form.testName) return;

    setSaving(true);
    try {
      const { error } = await supabase.from('test_results').insert([
        {
          center_id: selectedCenter,
          student_id: form.studentId,
          test_name: form.testName,
          test_date: form.testDate,
          score: form.score,
          out_of_marks: form.outOfMarks,
          program_year: selectedYear,
          created_by: userData?.uid,
        },
      ]);
      if (error) throw error;
      setForm((prev) => ({ ...prev, score: 0, testName: '' }));
      await fetchData(selectedCenter);
    } catch (error) {
      console.error('Error saving result:', error);
      alert('Could not save result. Check your permissions.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this test result?')) return;
    try {
      const { error } = await supabase.from('test_results').delete().eq('id', id);
      if (error) throw error;
      await fetchData(selectedCenter);
    } catch (error) {
      console.error('Error deleting result:', error);
      alert('Failed to delete result.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-semibold text-gray-700 block mb-2">Center</label>
            <select
              value={selectedCenter}
              onChange={(e) => {
                const next = e.target.value;
                setSelectedCenter(next);
                fetchData(next);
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
          <div className="text-sm text-gray-500 bg-gray-50 rounded-xl p-3 flex items-center">
            Record, review, and manage student test marks for {selectedYear}.
          </div>
        </div>
      </div>

      <form onSubmit={handleAddResult} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
          <PlusCircle className="w-5 h-5 text-[#1A6FA8]" /> Add Test Result
        </h3>
        <div className="grid md:grid-cols-5 gap-3">
          <input
            required
            type="text"
            value={form.testName}
            onChange={(e) => setForm((prev) => ({ ...prev, testName: e.target.value }))}
            placeholder="Test name"
            className="border border-gray-300 rounded-lg p-2.5 text-sm"
          />
          <input
            required
            type="date"
            value={form.testDate}
            onChange={(e) => setForm((prev) => ({ ...prev, testDate: e.target.value }))}
            className="border border-gray-300 rounded-lg p-2.5 text-sm"
          />
          <select
            required
            value={form.studentId}
            onChange={(e) => setForm((prev) => ({ ...prev, studentId: e.target.value }))}
            className="border border-gray-300 rounded-lg p-2.5 text-sm"
          >
            <option value="">Select student</option>
            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.name} ({student.grade})
              </option>
            ))}
          </select>
          <input
            required
            type="number"
            min="0"
            max={form.outOfMarks}
            value={form.score}
            onChange={(e) => setForm((prev) => ({ ...prev, score: Number(e.target.value) }))}
            placeholder="Score"
            className="border border-gray-300 rounded-lg p-2.5 text-sm"
          />
          <div className="flex gap-2">
            <input
              required
              type="number"
              min="1"
              value={form.outOfMarks}
              onChange={(e) => setForm((prev) => ({ ...prev, outOfMarks: Number(e.target.value) }))}
              placeholder="Out of"
              className="w-24 border border-gray-300 rounded-lg p-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={saving || !selectedCenter}
              className="flex-1 bg-[#0D1B2A] text-white rounded-lg text-sm font-semibold hover:bg-[#1a2d45] disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      </form>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h3 className="font-bold text-gray-900">Recorded Results</h3>
        </div>
        {loading ? (
          <div className="p-8 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#F4A228]" />
          </div>
        ) : results.length === 0 ? (
          <p className="p-8 text-center text-sm text-gray-500">No test results found for this center and year.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="text-left p-3 font-semibold">Date</th>
                  <th className="text-left p-3 font-semibold">Test</th>
                  <th className="text-left p-3 font-semibold">Student</th>
                  <th className="text-left p-3 font-semibold">Grade</th>
                  <th className="text-left p-3 font-semibold">Score</th>
                  <th className="text-left p-3 font-semibold">%</th>
                  <th className="text-left p-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {results.map((result) => {
                  const percentage = Number(result.out_of_marks) > 0
                    ? (Number(result.score) / Number(result.out_of_marks)) * 100
                    : 0;
                  return (
                    <tr key={result.id} className="border-t border-gray-100">
                      <td className="p-3">{result.test_date}</td>
                      <td className="p-3 font-medium">{result.test_name}</td>
                      <td className="p-3">{result.students?.name || '-'}</td>
                      <td className="p-3">{result.students?.grade || '-'}</td>
                      <td className="p-3">{result.score}/{result.out_of_marks}</td>
                      <td className="p-3 font-semibold">{percentage.toFixed(1)}%</td>
                      <td className="p-3">
                        <button
                          onClick={() => handleDelete(result.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-red-50 text-red-600 border border-red-200 px-2 py-1 text-xs font-semibold"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
