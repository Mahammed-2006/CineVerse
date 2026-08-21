import React, { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Users, CalendarDays, ArrowLeft, Search, Plus, Trash2,
  ChevronRight, Shield, Clock, CheckCircle, CalendarClock,
  AlertCircle, Code2, Tag, Loader2, X
} from 'lucide-react';

// ─── Helpers ────────────────────────────────────────────────────────────────
const difficultyStyle = (d) => {
  if (d === 'Easy') return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25';
  if (d === 'Medium') return 'bg-amber-500/10 text-amberald-400 border-amber-500/25';
  return 'bg-rose-500/10 text-rose-400 border-rose-500/25';
};

const statusBadge = (s) => {
  if (s === 'active')   return { label: 'Active Today', cls: 'bg-violet-500/10 text-violet-400 border-violet-500/25', Icon: CheckCircle };
  if (s === 'upcoming') return { label: 'Upcoming',     cls: 'bg-sky-500/10 text-sky-400 border-sky-500/25',     Icon: CalendarClock };
  return                       { label: 'Past',         cls: 'bg-zinc-700/40 text-zinc-400 border-zinc-700',     Icon: Clock };
};

// ─── Sub-components ──────────────────────────────────────────────────────────
const SectionHeader = ({ icon: Icon, title, accent = 'text-violet-400' }) => (
  <div className="flex items-center gap-2 mb-6">
    <Icon className={`w-5 h-5 ${accent}`} />
    <h2 className="text-lg font-bold text-slate-200">{title}</h2>
  </div>
);

// ─── Main Component ──────────────────────────────────────────────────────────
const Admin = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Tabs: 'users' | 'challenges'
  const [activeTab, setActiveTab] = useState('users');

  // Users state
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [userDetail, setUserDetail] = useState(null);
  const [note, setNote] = useState('');
  const [loadingUsers, setLoadingUsers] = useState(true);

  // Challenges state
  const [challenges, setChallenges] = useState([]);
  const [loadingChallenges, setLoadingChallenges] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formBusy, setFormBusy] = useState(false);
  const [formMsg, setFormMsg] = useState(null); // { type: 'success'|'error', text }
  const [form, setForm] = useState({
    title: '',
    problem_text: '',
    difficulty: 'Medium',
    language: 'any',
    topic_tags: '',
    date_assigned: '',
    test_cases: '',
  });

  // Guard
  useEffect(() => {
    if (user?.role !== 'admin') { navigate('/dashboard'); return; }
    fetchUsers();
  }, [user, navigate]);

  // Fetch challenges when tab switches
  useEffect(() => {
    if (activeTab === 'challenges') fetchChallenges();
  }, [activeTab]);

  // ── Data fetchers ──────────────────────────────────────────────────────────
  const fetchUsers = async () => {
    try {
      const res = await adminAPI.getUsers({ search });
      setUsers(res.data);
    } catch (e) { console.error(e); }
    finally { setLoadingUsers(false); }
  };

  const fetchChallenges = async () => {
    setLoadingChallenges(true);
    try {
      const res = await adminAPI.getChallenges();
      setChallenges(res.data);
    } catch (e) { console.error(e); }
    finally { setLoadingChallenges(false); }
  };

  const handleViewUser = async (uid) => {
    try {
      const res = await adminAPI.getUserDetail(uid);
      setUserDetail(res.data);
      setSelectedUser(uid);
    } catch (e) { console.error(e); }
  };

  const handleAddNote = async () => {
    if (!note || !selectedUser) return;
    try {
      await adminAPI.addNote(selectedUser, note);
      setNote('');
      handleViewUser(selectedUser);
    } catch (e) { console.error(e); }
  };

  const handleDeleteChallenge = async (id) => {
    if (!window.confirm('Delete this challenge?')) return;
    try {
      await adminAPI.deleteChallenge(id);
      setChallenges(prev => prev.filter(c => c.id !== id));
    } catch (e) { console.error(e); }
  };

  const handleQueueSubmit = async (e) => {
    e.preventDefault();
    setFormBusy(true);
    setFormMsg(null);
    try {
      // Parse test cases from JSON format
      let parsedTestCases = [];
      if (form.test_cases.trim()) {
        try {
          parsedTestCases = JSON.parse(form.test_cases);
          if (!Array.isArray(parsedTestCases)) {
            throw new Error('Test cases must be an array');
          }
        } catch (err) {
          setFormMsg({ type: 'error', text: 'Invalid test cases format. Must be valid JSON array.' });
          setFormBusy(false);
          return;
        }
      }

      const payload = {
        title: form.title,
        problem_text: form.problem_text,
        difficulty: form.difficulty,
        language: form.language,
        topic_tags: form.topic_tags ? form.topic_tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        date_assigned: new Date(form.date_assigned).toISOString(),
        test_cases: parsedTestCases,
      };
      await adminAPI.queueChallenge(payload);
      setFormMsg({ type: 'success', text: 'Challenge queued successfully!' });
      setForm({ title: '', problem_text: '', difficulty: 'Medium', language: 'any', topic_tags: '', date_assigned: '', test_cases: '' });
      fetchChallenges();
    } catch (err) {
      setFormMsg({ type: 'error', text: err.response?.data?.detail || 'Failed to queue challenge.' });
    } finally {
      setFormBusy(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">

      {/* Header */}
      <header className="bg-slate-900/90 backdrop-blur border-b border-slate-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-slate-400 hover:text-slate-200 transition font-semibold text-sm bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-700"
          >
            <ArrowLeft className="w-4 h-4" /> Dashboard
          </button>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-violet-400" />
            <span className="text-lg font-bold bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              CodeMentor2026 Admin Panel
            </span>
          </div>
          <div className="text-xs font-semibold text-slate-500 capitalize bg-slate-800 px-2 py-1 rounded border border-slate-700">
            {user?.name}
          </div>
        </div>
      </header>

      {/* Tab Bar */}
      <div className="border-b border-slate-800 bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 flex gap-1 pt-2">
          {[
            { id: 'users',      label: 'User Management', Icon: Users },
            { id: 'challenges', label: 'Challenge Queue',  Icon: CalendarDays },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-t-lg text-sm font-semibold border-b-2 transition ${
                activeTab === tab.id
                  ? 'border-violet-500 text-violet-300 bg-slate-800/50'
                  : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              <tab.Icon className="w-4 h-4" /> {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* ── USERS TAB ─────────────────────────────────────────────────────── */}
        {activeTab === 'users' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* User List */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl flex flex-col">
              <div className="bg-slate-950/50 px-6 py-4 border-b border-slate-800">
                <SectionHeader icon={Users} title="All Users" />
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search by name or email..."
                    value={search}
                    onChange={e => { setSearch(e.target.value); fetchUsers(); }}
                    className="w-full pl-9 pr-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500 transition"
                  />
                </div>
              </div>

              <div className="divide-y divide-slate-800 max-h-[60vh] overflow-y-auto">
                {loadingUsers ? (
                  <div className="p-8 flex justify-center">
                    <Loader2 className="w-6 h-6 text-violet-400 animate-spin" />
                  </div>
                ) : users.length === 0 ? (
                  <p className="p-8 text-center text-slate-500">No users found.</p>
                ) : users.map(u => (
                  <div
                    key={u.id}
                    onClick={() => handleViewUser(u.id)}
                    className={`p-4 cursor-pointer hover:bg-slate-800/50 transition group flex items-center justify-between ${
                      selectedUser === u.id ? 'bg-slate-800/50 border-l-2 border-violet-500' : ''
                    }`}
                  >
                    <div>
                      <p className="font-semibold text-slate-200">{u.name}</p>
                      <p className="text-xs text-slate-400">{u.email}</p>
                      <div className="flex gap-2 mt-1">
                        <span className="text-xs px-1.5 py-0.5 rounded bg-slate-700 text-slate-300 capitalize">{u.primary_language}</span>
                        <span className="text-xs px-1.5 py-0.5 rounded bg-slate-700 text-slate-300 capitalize">{u.current_level}</span>
                        {u.role === 'admin' && (
                          <span className="text-xs px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300 border border-violet-500/30">admin</span>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-violet-400 transition" />
                  </div>
                ))}
              </div>
            </div>

            {/* User Detail Panel */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
              {userDetail ? (
                <div className="flex flex-col h-full">
                  <div className="bg-slate-950/50 px-6 py-4 border-b border-slate-800">
                    <SectionHeader icon={Shield} title="User Journey" />
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      {[
                        ['Name',     userDetail.user.name],
                        ['Email',    userDetail.user.email],
                        ['Role',     userDetail.user.role],
                        ['Language', userDetail.user.primary_language],
                        ['Level',    userDetail.user.current_level],
                        ['Joined',   new Date(userDetail.user.created_at).toLocaleDateString()],
                      ].map(([k, v]) => (
                        <div key={k} className="bg-slate-800/50 px-3 py-2 rounded-lg border border-slate-700/50">
                          <p className="text-xs text-slate-500 uppercase tracking-wider mb-0.5">{k}</p>
                          <p className="text-slate-200 font-semibold capitalize truncate">{v}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-6 flex flex-col gap-5 overflow-y-auto flex-1">
                    {/* Add Note */}
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Add Admin Note</p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={note}
                          onChange={e => setNote(e.target.value)}
                          placeholder="Write a note..."
                          className="flex-1 px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500 transition"
                        />
                        <button
                          onClick={handleAddNote}
                          className="bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 rounded-lg text-sm font-semibold transition"
                        >
                          Add
                        </button>
                      </div>
                    </div>

                    {/* Submissions */}
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                        Submissions ({userDetail.submission_history.length})
                      </p>
                      <div className="max-h-40 overflow-y-auto space-y-2">
                        {userDetail.submission_history.map(sub => (
                          <div key={sub.id} className="bg-slate-800/50 rounded-lg px-3 py-2 text-xs flex justify-between items-center border border-slate-700/50">
                            <div>
                              <p className="font-semibold text-slate-200 capitalize">{sub.language}</p>
                              <p className="text-slate-500">{new Date(sub.submitted_at).toLocaleDateString()}</p>
                            </div>
                            {sub.ai_review && (
                              <span className="font-bold text-violet-400">{sub.ai_review.score}/100</span>
                            )}
                          </div>
                        ))}
                        {userDetail.submission_history.length === 0 && (
                          <p className="text-slate-500 text-xs">No submissions yet.</p>
                        )}
                      </div>
                    </div>

                    {/* Progress */}
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                        Progress Logs ({userDetail.progress_history.length})
                      </p>
                      <div className="max-h-40 overflow-y-auto space-y-2">
                        {userDetail.progress_history.map(log => (
                          <div key={log.id} className="bg-slate-800/50 rounded-lg px-3 py-2 text-xs border border-slate-700/50">
                            <p className="text-slate-500 mb-0.5">{new Date(log.logged_at).toLocaleString()}</p>
                            <p className="text-slate-300">{log.note}</p>
                          </div>
                        ))}
                        {userDetail.progress_history.length === 0 && (
                          <p className="text-slate-500 text-xs">No progress logs yet.</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center py-20 text-center">
                  <Users className="w-12 h-12 text-slate-700 mb-4" />
                  <p className="text-slate-500">Select a user to view their journey</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── CHALLENGES TAB ────────────────────────────────────────────────── */}
        {activeTab === 'challenges' && (
          <div className="flex flex-col gap-6">

            {/* Top Bar */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-slate-200">Challenge Queue</h2>
                <p className="text-slate-500 text-sm mt-1">View past, active, and upcoming daily challenges.</p>
              </div>
              <button
                onClick={() => { setShowForm(!showForm); setFormMsg(null); }}
                className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white px-4 py-2.5 rounded-xl font-semibold text-sm shadow-lg shadow-violet-900/30 transition"
              >
                {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {showForm ? 'Close' : 'Queue Challenge'}
              </button>
            </div>

            {/* Creation Form */}
            {showForm && (
              <div className="bg-slate-900 border border-violet-500/30 rounded-xl p-6 shadow-2xl shadow-violet-900/10">
                <h3 className="text-lg font-bold text-slate-200 mb-5 flex items-center gap-2">
                  <CalendarDays className="w-5 h-5 text-violet-400" /> New Challenge
                </h3>
                <form onSubmit={handleQueueSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Title */}
                  <div className="md:col-span-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Problem Title *</label>
                    <input
                      required
                      value={form.title}
                      onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                      placeholder="e.g. Two Sum"
                      className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500 transition"
                    />
                  </div>

                  {/* Problem Statement */}
                  <div className="md:col-span-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Problem Statement *</label>
                    <textarea
                      required
                      rows={6}
                      value={form.problem_text}
                      onChange={e => setForm(p => ({ ...p, problem_text: e.target.value }))}
                      placeholder="Describe the problem, input/output format, constraints, and examples..."
                      className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500 transition resize-y font-mono"
                    />
                  </div>

                  {/* Difficulty */}
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Difficulty *</label>
                    <select
                      value={form.difficulty}
                      onChange={e => setForm(p => ({ ...p, difficulty: e.target.value }))}
                      className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-violet-500 transition"
                    >
                      <option>Easy</option>
                      <option>Medium</option>
                      <option>Hard</option>
                    </select>
                  </div>

                  {/* Language */}
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Language</label>
                    <select
                      value={form.language}
                      onChange={e => setForm(p => ({ ...p, language: e.target.value }))}
                      className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-violet-500 transition"
                    >
                      <option value="any">Any</option>
                      <option value="python">Python</option>
                      <option value="javascript">JavaScript</option>
                      <option value="java">Java</option>
                      <option value="cpp">C++</option>
                    </select>
                  </div>

                  {/* Topic Tags */}
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">
                      Topic Tags <span className="text-slate-600 normal-case">(comma-separated)</span>
                    </label>
                    <input
                      value={form.topic_tags}
                      onChange={e => setForm(p => ({ ...p, topic_tags: e.target.value }))}
                      placeholder="arrays, hashing, two-pointers"
                      className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500 transition"
                    />
                  </div>

                  {/* Date/Time */}
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">Go-Live Date & Time *</label>
                    <input
                      required
                      type="datetime-local"
                      value={form.date_assigned}
                      onChange={e => setForm(p => ({ ...p, date_assigned: e.target.value }))}
                      className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-violet-500 transition"
                    />
                  </div>

                  {/* Test Cases */}
                  <div className="md:col-span-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 block">
                      Test Cases <span className="text-slate-600 normal-case">(JSON array format)</span>
                    </label>
                    <textarea
                      rows={4}
                      value={form.test_cases}
                      onChange={e => setForm(p => ({ ...p, test_cases: e.target.value }))}
                      placeholder='[{"input": "5", "expected_output": "25"}, {"input": "10", "expected_output": "100"}]'
                      className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500 transition resize-y font-mono"
                    />
                    <p className="text-xs text-slate-500 mt-1">Format: JSON array with objects containing "input" and "expected_output" keys</p>
                  </div>

                  {/* Submit */}
                  <div className="md:col-span-2 flex items-center gap-4">
                    <button
                      type="submit"
                      disabled={formBusy}
                      className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white px-6 py-2.5 rounded-lg font-semibold text-sm transition"
                    >
                      {formBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                      {formBusy ? 'Queuing...' : 'Queue Challenge'}
                    </button>
                    {formMsg && (
                      <div className={`flex items-center gap-2 text-sm font-semibold ${formMsg.type === 'success' ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {formMsg.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                        {formMsg.text}
                      </div>
                    )}
                  </div>
                </form>
              </div>
            )}

            {/* Challenge List */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
              <div className="bg-slate-950/50 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
                <h3 className="font-bold text-slate-200 flex items-center gap-2">
                  <CalendarDays className="w-5 h-5 text-violet-400" />
                  All Challenges ({challenges.length})
                </h3>
                <button onClick={fetchChallenges} className="text-xs text-slate-400 hover:text-violet-400 transition font-semibold">Refresh ↻</button>
              </div>

              {loadingChallenges ? (
                <div className="p-12 flex justify-center">
                  <Loader2 className="w-6 h-6 text-violet-400 animate-spin" />
                </div>
              ) : challenges.length === 0 ? (
                <div className="p-12 text-center text-slate-500 flex flex-col items-center gap-3">
                  <CalendarDays className="w-12 h-12 text-slate-700" />
                  <p>No challenges queued yet. Create the first one!</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-800">
                  {challenges.map(ch => {
                    const { label, cls, Icon: SIcon } = statusBadge(ch.status);
                    return (
                      <div key={ch.id} className="p-5 hover:bg-slate-800/30 transition group flex flex-col sm:flex-row sm:items-center gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <span className={`flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold border ${cls}`}>
                              <SIcon className="w-3 h-3" /> {label}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-xs font-bold border ${difficultyStyle(ch.difficulty)}`}>
                              {ch.difficulty}
                            </span>
                            {ch.language && ch.language !== 'any' && (
                              <span className="flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold bg-slate-800 text-slate-400 border border-slate-700">
                                <Code2 className="w-3 h-3" /> {ch.language}
                              </span>
                            )}
                          </div>

                          <p className="text-slate-200 font-semibold text-sm truncate">{ch.title}</p>

                          <div className="flex items-center gap-4 mt-1.5 text-xs text-slate-500">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {new Date(ch.date_assigned).toLocaleString()}
                            </span>
                            {ch.topic_tags?.length > 0 && (
                              <span className="flex items-center gap-1">
                                <Tag className="w-3 h-3" />
                                {ch.topic_tags.slice(0, 3).join(', ')}
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={() => handleDeleteChallenge(ch.id)}
                          className="flex items-center gap-1.5 text-rose-500/60 hover:text-rose-400 hover:bg-rose-500/10 px-3 py-1.5 rounded-lg border border-transparent hover:border-rose-500/20 transition text-xs font-semibold"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;
