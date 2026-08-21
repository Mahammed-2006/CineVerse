import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { submissionsAPI, challengesAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';
import {
  Code2,
  Award,
  Activity,
  Terminal,
  Map,
  LogOut,
  RefreshCw,
  Play,
  ArrowRight,
  Settings,
  Calendar,
  CheckCircle,
  Clock,
  FileCode
} from 'lucide-react';

// Sample main.py code snippets for daily challenges
const MAIN_PY_SAMPLES = {
  'Two Sum': `# Write your solution here\n# Example:\n# Given an array of integers ` + '`nums`' + ` and an integer ` + '`target`' + `, return indices of the two numbers such that they add up to ` + '`target`' + `.\n\ndef twoSum(nums, target):\n    # Your code here\n    pass`,
  'Reverse String': `# Write your solution here\n# Example:\n# Write a function that reverses a string.\n\ndef reverseString(s):\n    # Your code here\n    pass`,
  'Fibonacci Number': `# Write your solution here\n# Example:\n# The Fibonacci numbers, commonly denoted F(n), form a sequence\n# called the Fibonacci sequence, where each number is the sum of the\n# preceding numbers.\n\ndef fib(n):\n    # Your code here\n    pass`,
  'Maximum Subarray': `# Write your solution here\n# Example:\n# Given an integer array ` + '`nums`' + `, find the subarray with the largest sum.\n\ndef maxSubArray(nums):\n    # Your code here\n    pass`,
  'Merge Sorted Array': `# Write your solution here\n# Example:\n# You are given two integer arrays ` + '`nums1`' + ` and ` + '`nums2`' + ` sorted in ascending order.\n\ndef merge(nums1, m, nums2, n):\n    # Your code here\n    pass`,
  'Container With Most Water': `# Write your solution here\n# Example:\n# Given ` + '`n`' + ` non-negative integers a1, a2, ..., an,\n# where each represents a point at coordinate (i, ai).\nap = 0\nfor i in range(n):\n    ap = max(ap, ai * (i - ap))` + `\n\ndef maxArea(height):\n    # Your code here\n    pass`
};

// Common algorithm template
const PYTHON_TEMPLATE = `# Write your solution here
def solution():
    # Your code here
    pass

if __name__ == "__main__":
    solution()
`;

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState([]);
  const [todayChallenge, setTodayChallenge] = useState(null);
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async (forceRefresh = false) => {
    if (forceRefresh) setRefreshing(true);
    try {
      const [submissionsRes, challengeRes, streakRes] = await Promise.all([
        submissionsAPI.getHistory(),
        challengesAPI.getToday(forceRefresh),
        challengesAPI.getStreak(),
      ]);
      setSubmissions(submissionsRes.data);
      setTodayChallenge(challengeRes.data);
      setStreak(streakRes.data.streak);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const getMainPyCode = () => {
    if (todayChallenge?.problem_text) {
      const problemName = todayChallenge.problem_text.split('.')[0] || '';
      return MAIN_PY_SAMPLES[problemName] || PYTHON_TEMPLATE;
    }
    return PYTHON_TEMPLATE;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-zinc-400">
        <div className="w-8 h-8 border-4 border-zinc-700 border-t-violet-500 rounded-full animate-spin mb-4" />
        <p className="font-semibold tracking-wide animate-pulse">Loading Workspace...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-zinc-100 font-sans">

      {/* Header */}
      <header className="bg-zinc-900/90 backdrop-blur border-b border-zinc-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-violet-500/10 text-violet-400 rounded-lg border border-violet-500/20">
              <Code2 className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
              Code Mentorship Studio
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-zinc-800 rounded-lg border border-zinc-700/60">
              <div className="w-2 h-2 rounded-full bg-violet-500" />
              <span className="text-sm font-semibold text-zinc-300 capitalize">{user?.name}</span>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-2 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 px-3 py-1.5 rounded-lg border border-transparent hover:border-rose-500/30 transition text-sm font-semibold"
            >
              <LogOut className="w-4 h-4" /> <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Top Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-2xl flex items-center gap-4">
            <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl border border-indigo-500/20">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Current Level</p>
              <p className="text-2xl font-bold text-zinc-200 capitalize">{user?.current_level}</p>
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-2xl flex items-center gap-4">
            <div className="p-3 bg-orange-500/10 text-rose-400 rounded-xl border border-orange-500/20">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Daily Streak</p>
              <p className="text-2xl font-bold text-zinc-200 flex items-baseline gap-1">
                {streak} <span className="text-sm text-zinc-400 font-medium lowercase">days</span>
              </p>
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-2xl flex items-center gap-4">
            <div className="p-3 bg-cyan-500/10 text-sky-400 rounded-xl border border-cyan-500/20">
              <Terminal className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Total Submissions</p>
              <p className="text-2xl font-bold text-zinc-200">{submissions.length}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
          {/* Daily Challenge Card - Split Layout with main.py at Bottom */}
          <div className="lg:col-span-6 bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl flex flex-col">
            <div className="bg-slate-950/50 px-6 py-4 border-b border-zinc-800 flex justify-between items-center">
              <h2 className="text-lg font-bold text-zinc-200 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-amber-400" /> Today's Challenge
              </h2>
              <div className="flex gap-3">
                <button
                  onClick={() => fetchData(true)}
                  disabled={refreshing}
                  className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-amber-400 transition bg-zinc-800 hover:bg-zinc-800/80 px-3 py-1.5 rounded-md border border-zinc-700"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} /> Refresh
                </button>
              </div>
            </div>

            {/* Split Content Area */}
            <div className="grid grid-cols-1 h-full divide-y divide-zinc-800">
              {/* Top Section - Challenge Content */}
              <div className="flex-1 overflow-y-auto p-6">
                {todayChallenge ? (
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="px-2.5 py-1 text-xs font-bold uppercase tracking-widest bg-zinc-800 text-zinc-300 rounded border border-zinc-700">
                        {todayChallenge.language}
                      </span>
                      <span className={`px-2.5 py-1 text-xs font-bold uppercase tracking-widest rounded border ${
                        todayChallenge.difficulty === 'Easy' ? 'bg-violet-500/10 text-violet-400 border-violet-500/20' :
                        todayChallenge.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                        'bg-rose-500/10 text-rose-400 border-rose-500/20'
                      }`}>
                        {todayChallenge.difficulty}
                      </span>
                      {todayChallenge.completed && (
                        <span className="flex items-center gap-1 text-xs font-bold uppercase text-violet-400 ml-auto">
                          <CheckCircle className="w-4 h-4" /> Completed
                        </span>
                      )}
                    </div>

                    <div className="bg-slate-950/50 border border-zinc-800/80 rounded-lg p-4 mb-2">
                      <p className="text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap font-sans">
                        {todayChallenge.problem_text}
                      </p>
                    </div>

                    {/* Test Cases Display */}
                    {todayChallenge.test_cases && todayChallenge.test_cases.length > 0 && (
                      <div className="bg-zinc-800/50 border border-zinc-700/80 rounded-lg p-4 mb-2">
                        <h3 className="text-sm font-bold text-zinc-200 mb-3 flex items-center gap-2">
                          <Terminal className="w-4 h-4 text-amber-400" /> Test Cases
                        </h3>
                        <div className="space-y-2 max-h-32 overflow-y-auto">
                          {todayChallenge.test_cases.map((test, idx) => (
                            <div key={idx} className="bg-slate-950/50 rounded p-3 border border-zinc-800">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-xs font-bold text-zinc-500">Test Case {idx + 1}</span>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                <div>
                                  <span className="text-zinc-500 font-semibold">Input:</span>
                                  <pre className="text-zinc-300 mt-1 bg-zinc-900/50 p-2 rounded overflow-x-auto text-xs">{test.input || '(No input)'}</pre>
                                </div>
                                <div>
                                  <span className="text-zinc-500 font-semibold">Expected Output:</span>
                                  <pre className="text-zinc-300 mt-1 bg-zinc-900/50 p-2 rounded overflow-x-auto text-xs">{test.expected_output}</pre>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Test Results Display */}
                    {todayChallenge.test_results && todayChallenge.test_results.length > 0 && (
                      <div className="bg-zinc-800/50 border border-zinc-700/80 rounded-lg p-4 mb-2">
                        <h3 className="text-sm font-bold text-zinc-200 mb-3 flex items-center gap-2">
                          <Activity className="w-4 h-4 text-sky-400" /> Test Results
                        </h3>
                        <div className="space-y-2 max-h-40 overflow-y-auto">
                          {todayChallenge.test_results.map((result, idx) => (
                            <div key={idx} className={`rounded p-3 border ${
                              result.passed
                                ? 'bg-emerald-500/10 border-emerald-500/30'
                                : 'bg-rose-500/10 border-rose-500/30'
                            }`}>
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-bold text-zinc-300">Test Case {result.test_case}</span>
                                {result.passed ? (
                                  <span className="flex items-center gap-1 text-xs font-bold text-emerald-400">
                                    <CheckCircle className="w-3.5 h-3.5" /> Passed
                                  </span>
                                ) : (
                                  <span className="flex items-center gap-1 text-xs font-bold text-rose-400">
                                    ✗ Failed
                                  </span>
                                )}
                              </div>
                              {!result.passed && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs mt-2">
                                  <div>
                                    <span className="text-zinc-500 font-semibold">Expected:</span>
                                    <pre className="text-zinc-300 mt-1 bg-zinc-900/50 p-2 rounded overflow-x-auto text-xs">{result.expected_output}</pre>
                                  </div>
                                  <div>
                                    <span className="text-zinc-500 font-semibold">Actual:</span>
                                    <pre className="text-zinc-300 mt-1 bg-zinc-900/50 p-2 rounded overflow-x-auto text-xs">{result.actual_output || 'No output'}</pre>
                                  </div>
                                </div>
                              )}
                              {result.error && (
                                <div className="mt-2 text-xs">
                                  <span className="text-zinc-500 font-semibold">Error:</span>
                                  <pre className="text-rose-400 mt-1 bg-zinc-900/50 p-2 rounded overflow-x-auto text-xs">{result.error}</pre>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                        <div className={`mt-3 p-2 rounded-lg border ${
                          todayChallenge.all_tests_passed
                            ? 'bg-emerald-500/10 border-emerald-500/30'
                            : 'bg-rose-500/10 border-rose-500/30'
                        }`}>
                          <p className={`text-xs font-bold ${
                            todayChallenge.all_tests_passed ? 'text-emerald-400' : 'text-rose-400'
                          }`}>
                            {todayChallenge.all_tests_passed
                              ? '✓ All test cases passed!'
                              : `✗ ${todayChallenge.test_results.filter(r => r.passed).length}/${todayChallenge.test_results.length} test cases passed`}
                          </p>
                        </div>
                      </div>
                    )}

                    {!todayChallenge.completed && (
                      <div className="pt-2">
                        <button
                          onClick={() => navigate('/submit', { state: { source: 'daily_challenge' } })}
                          className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white px-6 py-2.5 rounded-lg font-semibold text-sm shadow-lg shadow-emerald-900/30 transition w-full justify-center sm:w-auto"
                        >
                          <Play className="w-4 h-4 fill-white" /> Solve Challenge
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-10">
                    <p className="text-slate-500 mb-4">No challenge available for today.</p>
                    <button
                      onClick={() => fetchData(true)}
                      className="inline-flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-white px-5 py-2 rounded-lg font-semibold text-sm transition"
                    >
                      Generate Challenge
                    </button>
                  </div>
                )}
              </div>

              {/* Divider */}
              <div className="border-t border-zinc-800" />

              {/* Bottom Section - main.py Preview */}
              <div className="bg-slate-950/60 flex flex-col">
                <div className="bg-zinc-900/60 px-4 py-2.5 border-b border-zinc-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileCode className="w-4 h-4 text-violet-400" />
                    <span className="text-xs font-mono text-zinc-300">main.py</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-zinc-500 font-mono">Python 3</span>
                  </div>
                </div>
                <div className="flex-1 p-3 overflow-y-auto font-mono text-xs text-zinc-300 bg-zinc-950/40">
                  <pre className="language-python whitespace-pre-wrap leading-4">
                    {getMainPyCode()}
                  </pre>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="lg:col-span-4 bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl flex flex-col">
            <div className="bg-slate-950/50 px-6 py-4 border-b border-zinc-800">
              <h2 className="text-lg font-bold text-zinc-200">Quick Actions</h2>
            </div>
            <div className="p-6 flex flex-col gap-3">
              <button
                onClick={() => navigate('/submit')}
                className="w-full flex items-center justify-between bg-zinc-800 hover:bg-zinc-700/80 border border-zinc-700 hover:border-violet-500/50 text-zinc-200 py-3.5 px-4 rounded-xl transition group"
              >
                <span className="flex items-center gap-3 font-semibold text-sm">
                  <Terminal className="w-5 h-5 text-violet-400" /> Free Practice Studio
                </span>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-violet-400 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => navigate('/problems')}
                className="w-full flex items-center justify-between bg-zinc-800 hover:bg-zinc-700/80 border border-zinc-700 hover:border-emerald-500/50 text-zinc-200 py-3.5 px-4 rounded-xl transition group"
              >
                <span className="flex items-center gap-3 font-semibold text-sm">
                  <Code2 className="w-5 h-5 text-emerald-400" /> Problems Library
                </span>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => navigate('/roadmaps')}
                className="w-full flex items-center justify-between bg-zinc-800 hover:bg-zinc-700/80 border border-zinc-700 hover:border-indigo-500/50 text-zinc-200 py-3.5 px-4 rounded-xl transition group"
              >
                <span className="flex items-center gap-3 font-semibold text-sm">
                  <Map className="w-5 h-5 text-amber-400" /> Learning Roadmaps
                </span>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-amber-400 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => navigate('/progress')}
                className="w-full flex items-center justify-between bg-zinc-800 hover:bg-zinc-700/80 border border-zinc-700 hover:border-cyan-500/50 text-zinc-200 py-3.5 px-4 rounded-xl transition group"
              >
                <span className="flex items-center gap-3 font-semibold text-sm">
                  <Activity className="w-5 h-5 text-sky-400" /> My Progress
                </span>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-sky-400 group-hover:translate-x-1 transition-transform" />
              </button>

              {user?.role === 'admin' && (
                <div className="mt-auto pt-4 border-t border-zinc-800">
                  <button
                    onClick={() => navigate('/admin')}
                    className="w-full flex items-center justify-between bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 hover:border-rose-500/40 text-rose-400 py-3.5 px-4 rounded-xl transition group"
                  >
                    <span className="flex items-center gap-3 font-semibold text-sm">
                      <Settings className="w-5 h-5" /> Admin Panel
                    </span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Submissions */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl">
          <div className="bg-slate-950/50 px-6 py-4 border-b border-zinc-800 flex justify-between items-center">
            <h2 className="text-lg font-bold text-zinc-200 flex items-center gap-2">
              <Clock className="w-5 h-5 text-sky-400" /> Recent Submissions
            </h2>
          </div>

          <div className="p-0">
            {submissions.length > 0 ? (
              <div className="divide-y divide-zinc-800">
                {submissions.slice(0, 5).map((sub) => (
                  <div key={sub.id} className="p-6 hover:bg-zinc-800/30 transition flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-zinc-200 capitalize">{sub.language}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700">
                          {sub.source.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(sub.submitted_at).toLocaleString()}
                      </p>
                    </div>

                    {sub.ai_review && (
                      <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center bg-slate-950/50 sm:bg-transparent p-3 sm:p-0 rounded-lg border border-zinc-800 sm:border-none">
                        <p className="text-2xl font-bold bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                          {sub.ai_review.score}/100
                        </p>
                        <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                          {sub.ai_review.rank_label}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center text-slate-500 flex flex-col items-center">
                <Terminal className="w-12 h-12 text-zinc-700 mb-4" />
                <p className="mb-4">No submissions yet.</p>
                <button
                  onClick={() => navigate('/submit')}
                  className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-4 py-2 rounded-lg text-sm font-semibold border border-zinc-700 transition"
                >
                  Start your first practice
                </button>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;