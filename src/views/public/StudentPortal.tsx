import React, { useState } from 'react';
import { Search, TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function StudentPortal() {
  const [accessCode, setAccessCode] = useState('');
  const [showReport, setShowReport] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (accessCode.trim()) {
      setShowReport(true);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 w-full">
      <div className="mb-10">
        <h1 className="text-4xl font-black font-serif text-gray-900 mb-2">Student Grade Portal</h1>
        <p className="text-gray-500">Enter your access code provided by your Center In-Charge to view your report</p>
      </div>

      {!showReport ? (
        <div className="max-w-md bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
          <form onSubmit={handleSearch}>
            <div className="mb-6">
              <label className="block text-sm font-bold text-gray-700 mb-2">Student Access Code</label>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input 
                  type="text" 
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value)}
                  placeholder="e.g. ARN-2025-KDY-042" 
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:ring-2 focus:ring-[#0D1B2A] focus:border-transparent outline-none transition-all font-mono"
                />
              </div>
            </div>
            <button type="submit" className="w-full py-4 bg-gradient-to-br from-[#F4A228] to-[#E05C1A] text-white rounded-xl font-bold shadow-lg shadow-[#F4A228]/20 hover:scale-[1.02] transition-transform">
              View My Report
            </button>
          </form>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-xl shadow-gray-200/50">
          <div className="bg-gradient-to-br from-[#0D1B2A] to-[#1a3a5c] p-8 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl" />
            
            <div className="text-sm text-white/60 font-medium mb-2 uppercase tracking-wider">Student Report — Kandy Centre</div>
            <div className="text-3xl font-black font-serif mb-2">Kumara Perera</div>
            <div className="text-sm text-[#F9C96B] font-medium">Grade 11 · 2024/25 Programme</div>
            
            <button onClick={() => setShowReport(false)} className="absolute top-8 right-8 text-white/50 hover:text-white text-sm font-medium underline underline-offset-4">
              Change Student
            </button>
          </div>
          
          <div className="p-8">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-gray-100">
                    <th className="py-4 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Subject</th>
                    <th className="py-4 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Test 1</th>
                    <th className="py-4 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Test 2</th>
                    <th className="py-4 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Test 3</th>
                    <th className="py-4 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Avg</th>
                    <th className="py-4 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Trend</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  <tr className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-4 font-bold text-gray-900">Science</td>
                    <td className="py-4 px-4 text-gray-600">72</td>
                    <td className="py-4 px-4 text-gray-600">78</td>
                    <td className="py-4 px-4 text-gray-600">85</td>
                    <td className="py-4 px-4 font-black text-[#27AE60]">78.3</td>
                    <td className="py-4 px-4 text-[#27AE60]"><TrendingUp className="w-5 h-5" /></td>
                  </tr>
                  <tr className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-4 font-bold text-gray-900">Mathematics</td>
                    <td className="py-4 px-4 text-gray-600">65</td>
                    <td className="py-4 px-4 text-gray-600">70</td>
                    <td className="py-4 px-4 text-gray-600">68</td>
                    <td className="py-4 px-4 font-black text-[#1A6FA8]">67.7</td>
                    <td className="py-4 px-4 text-gray-400"><Minus className="w-5 h-5" /></td>
                  </tr>
                  <tr className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-4 font-bold text-gray-900">English</td>
                    <td className="py-4 px-4 text-gray-600">55</td>
                    <td className="py-4 px-4 text-gray-600">60</td>
                    <td className="py-4 px-4 text-gray-600">72</td>
                    <td className="py-4 px-4 font-black text-[#27AE60]">62.3</td>
                    <td className="py-4 px-4 text-[#27AE60]"><TrendingUp className="w-5 h-5" /></td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mt-10 p-6 bg-gray-50 rounded-2xl border border-gray-100">
              <div className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wider">Attendance this term</div>
              <div className="flex flex-wrap gap-8">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-[#27AE60]" />
                  <span className="text-gray-600">Present: <strong className="text-gray-900 text-lg">18</strong></span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-[#E74C3C]" />
                  <span className="text-gray-600">Absent: <strong className="text-gray-900 text-lg">2</strong></span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-[#F4A228]" />
                  <span className="text-gray-600">Rate: <strong className="text-gray-900 text-lg">90%</strong></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
