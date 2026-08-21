import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { problemsAPI } from '../services/api';
import {
  Code2,
  ArrowRight,
  Filter,
  Search,
  ChevronDown,
  CheckCircle,
  Clock,
  Star
} from 'lucide-react';

const DIFFICULTY_COLORS = {
  Easy: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  Medium: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  Hard: 'bg-rose-500/10 text-rose-400 border-rose-500/20'
};

const Problems = () => {
  const navigate = useNavigate();
  const [problems, setProblems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: '',
    difficulty: '',
    tags: '',
    search: ''
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchProblems();
    fetchCategories();
  }, [filters]);

  const fetchProblems = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.category) params.category = filters.category;
      if (filters.difficulty) params.difficulty = filters.difficulty;
      if (filters.tags) params.tags = filters.tags;
      
      const response = await problemsAPI.getProblems(params);
      setProblems(response.data.problems || []);
    } catch (error) {
      console.error('Error fetching problems:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await problemsAPI.getCategories();
      setCategories(response.data.categories || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleProblemClick = (titleSlug) => {
    navigate(`/solve/${titleSlug}`);
  };

  const filteredProblems = problems.filter(problem => {
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      return problem.title.toLowerCase().includes(searchLower) ||
             problem.tags.some(tag => tag.toLowerCase().includes(searchLower));
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-zinc-100 font-sans">
      {/* Header */}
      <header className="bg-zinc-900/90 backdrop-blur border-b border-zinc-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2 text-zinc-400 hover:text-violet-400 transition text-sm font-semibold"
            >
              <ArrowRight className="w-4 h-4 rotate-180" /> Dashboard
            </button>
            <div className="h-5 w-px bg-zinc-800" />
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-violet-500/10 text-violet-400 rounded-lg">
                <Code2 className="w-5 h-5" />
              </div>
              <h1 className="text-lg font-bold bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
                Problems Library
              </h1>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Search and Filters */}
        <div className="mb-6 space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
            <input
              type="text"
              placeholder="Search problems by title or tags..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent placeholder-zinc-500"
            />
          </div>

          {/* Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 text-sm font-semibold text-zinc-400 hover:text-zinc-200 transition"
          >
            <Filter className="w-4 h-4" />
            Filters
            <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>

          {/* Filter Panel */}
          {showFilters && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Category Filter */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                    Category
                  </label>
                  <select
                    value={filters.category}
                    onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                    className="w-full bg-zinc-800 text-zinc-200 text-sm px-3 py-2 rounded-lg border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-violet-500"
                  >
                    <option value="">All Categories</option>
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                {/* Difficulty Filter */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                    Difficulty
                  </label>
                  <select
                    value={filters.difficulty}
                    onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
                    className="w-full bg-zinc-800 text-zinc-200 text-sm px-3 py-2 rounded-lg border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-violet-500"
                  >
                    <option value="">All Difficulties</option>
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>

                {/* Tags Filter */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                    Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="arrays, strings, dynamic-programming"
                    value={filters.tags}
                    onChange={(e) => setFilters({ ...filters, tags: e.target.value })}
                    className="w-full bg-zinc-800 text-zinc-200 text-sm px-3 py-2 rounded-lg border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-violet-500 placeholder-zinc-500"
                  />
                </div>
              </div>

              {/* Clear Filters */}
              <button
                onClick={() => setFilters({ category: '', difficulty: '', tags: '', search: '' })}
                className="text-sm text-zinc-400 hover:text-rose-400 transition"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>

        {/* Problems Table */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-zinc-950/50 border-b border-zinc-800 text-xs font-bold uppercase tracking-wider text-zinc-400">
            <div className="col-span-1">Status</div>
            <div className="col-span-5">Title</div>
            <div className="col-span-2">Difficulty</div>
            <div className="col-span-2">Category</div>
            <div className="col-span-2">Acceptance</div>
          </div>

          {/* Problems List */}
          {loading ? (
            <div className="p-12 text-center text-zinc-500">
              <div className="w-8 h-8 border-4 border-zinc-700 border-t-violet-500 rounded-full animate-spin mx-auto mb-4" />
              <p>Loading problems...</p>
            </div>
          ) : filteredProblems.length === 0 ? (
            <div className="p-12 text-center text-zinc-500">
              <Code2 className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
              <p>No problems found matching your filters.</p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-800">
              {filteredProblems.map((problem) => (
                <button
                  key={problem.id}
                  onClick={() => handleProblemClick(problem.title_slug)}
                  className="w-full grid grid-cols-12 gap-4 px-6 py-4 hover:bg-zinc-800/50 transition items-center text-left"
                >
                  {/* Status */}
                  <div className="col-span-1">
                    <div className="w-6 h-6 rounded-full border-2 border-zinc-700" />
                  </div>

                  {/* Title */}
                  <div className="col-span-5">
                    <span className="text-sm font-semibold text-zinc-200 hover:text-violet-400 transition">
                      {problem.title}
                    </span>
                  </div>

                  {/* Difficulty */}
                  <div className="col-span-2">
                    <span className={`px-2 py-1 text-xs font-bold uppercase rounded border ${DIFFICULTY_COLORS[problem.difficulty]}`}>
                      {problem.difficulty}
                    </span>
                  </div>

                  {/* Category */}
                  <div className="col-span-2">
                    <span className="text-xs text-zinc-400">{problem.category}</span>
                  </div>

                  {/* Acceptance Rate */}
                  <div className="col-span-2">
                    <span className="text-xs text-zinc-400">
                      {problem.acceptance_rate ? `${(problem.acceptance_rate * 100).toFixed(1)}%` : 'N/A'}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Problems;
