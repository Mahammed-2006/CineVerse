import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  TrendingUp,
  Lightbulb,
  Zap,
  Code,
  Copy,
  Check,
  BarChart3,
  Clock,
  Cpu,
  Sparkles,
  ShieldAlert,
  ThumbsDown
} from 'lucide-react';

const AIAnalysisResult = ({ aiReview, language, executionSuccess }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [copied, setCopied] = useState(false);

  if (!aiReview) return null;

  const {
    score = 0,
    rank_label = 'Intermediate',
    strengths = [],
    weaknesses = [],
    improvement_tips = [],
    complexity_notes = '',
    category_scores = {},
    time_complexity = 'O(N)',
    space_complexity = 'O(1)',
    refactored_code = ''
  } = aiReview;

  const handleCopyCode = () => {
    if (refactored_code) {
      navigator.clipboard.writeText(refactored_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Rank badge styling
  const getRankBadge = (rank) => {
    switch (rank.toLowerCase()) {
      case 'expert':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'advanced':
        return 'bg-indigo-100 text-indigo-800 border-indigo-300';
      case 'intermediate':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      default:
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
    }
  };

  // Score color gradient
  const getScoreColor = (val) => {
    if (val >= 85) return 'from-emerald-500 to-teal-600 text-emerald-500';
    if (val >= 70) return 'from-blue-400 to-cyan-500 text-blue-400';
    if (val >= 50) return 'from-amber-400 to-yellow-500 text-amber-400';
    return 'from-rose-400 to-red-500 text-rose-400';
  };

  // Derive banner state from score + execution
  const hasExecError = executionSuccess === false;
  const getBannerState = () => {
    if (hasExecError) return 'error';
    if (score >= 85) return 'excellent';
    if (score >= 70) return 'good';
    if (score >= 50) return 'poor';
    return 'critical';
  };
  const bannerState = getBannerState();

  const BANNER = {
    excellent: {
      bg: 'from-slate-900 via-emerald-950 to-teal-950',
      glow: 'bg-emerald-500',
      border: 'border-emerald-500/40',
      Icon: Sparkles,
      iconColor: 'text-emerald-400',
      title: 'AI Analysis Completed',
      subtitle: 'Your code meets high quality standards.',
      badge: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40',
    },
    good: {
      bg: 'from-slate-900 via-slate-800 to-indigo-950',
      glow: 'bg-blue-500',
      border: 'border-blue-500/40',
      Icon: TrendingUp,
      iconColor: 'text-blue-400',
      title: 'AI Analysis Completed',
      subtitle: 'Good code — a few things to improve.',
      badge: 'bg-blue-500/20 text-blue-300 border border-blue-500/40',
    },
    poor: {
      bg: 'from-slate-900 via-amber-950/40 to-slate-900',
      glow: 'bg-amber-500',
      border: 'border-amber-500/40',
      Icon: ThumbsDown,
      iconColor: 'text-amber-400',
      title: 'Needs Improvement',
      subtitle: 'Your code has quality issues — review feedback below.',
      badge: 'bg-amber-500/20 text-amber-300 border border-amber-500/40',
    },
    critical: {
      bg: 'from-slate-900 via-rose-950/40 to-slate-900',
      glow: 'bg-rose-500',
      border: 'border-rose-500/40',
      Icon: ShieldAlert,
      iconColor: 'text-rose-400',
      title: 'Poor Code Quality',
      subtitle: 'Significant issues detected — major fixes required.',
      badge: 'bg-rose-500/20 text-rose-300 border border-rose-500/40',
    },
    error: {
      bg: 'from-slate-900 via-red-950/50 to-slate-900',
      glow: 'bg-red-600',
      border: 'border-red-500/50',
      Icon: XCircle,
      iconColor: 'text-red-400',
      title: 'Execution Error Detected',
      subtitle: 'Code failed to run — fix the errors in the terminal.',
      badge: 'bg-red-500/20 text-red-300 border border-red-500/40',
    },
  };

  const b = BANNER[bannerState];

  const categories = [
    { label: 'Correctness & Logic', key: 'correctness', defaultVal: Math.min(100, score + 4), color: 'bg-emerald-500' },
    { label: 'Readability & Structure', key: 'readability', defaultVal: Math.max(40, score - 5), color: 'bg-blue-500' },
    { label: 'Performance & Speed', key: 'performance', defaultVal: score, color: 'bg-indigo-500' },
    { label: 'Security & Edge Cases', key: 'security', defaultVal: Math.max(50, score - 8), color: 'bg-violet-500' },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
      {/* Header Banner */}
      <div className={`bg-gradient-to-r ${b.bg} p-6 text-white relative overflow-hidden`}>
        <div className={`absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full ${b.glow} opacity-10 blur-3xl pointer-events-none`} />
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">

          {/* Score Circle / Badge */}
          <div className="flex items-center gap-5">
            <div className={`relative flex items-center justify-center w-24 h-24 rounded-full bg-slate-900/80 border-4 ${b.border} shadow-inner`}>
              <span className={`text-3xl font-extrabold bg-gradient-to-tr ${getScoreColor(score)} bg-clip-text text-transparent`}>
                {hasExecError ? '!' : score}
              </span>
              <span className="absolute -bottom-1 text-[10px] uppercase font-bold tracking-wider text-slate-400">
                {hasExecError ? 'Error' : 'Score'}
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <b.Icon className={`w-5 h-5 ${b.iconColor}`} />
                <h3 className="text-xl font-bold tracking-wide">{b.title}</h3>
              </div>
              <p className="text-xs text-slate-400 mt-1 mb-2">{b.subtitle}</p>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full ${b.badge}`}>
                  {rank_label} Rank
                </span>
                {language && (
                  <span className="px-2.5 py-0.5 text-xs font-mono bg-slate-700/80 text-slate-300 rounded border border-slate-600 capitalize">
                    {language}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Complexity Cards */}
          <div className="flex gap-3 w-full md:w-auto">
            <div className="flex-1 md:flex-initial bg-slate-800/80 border border-slate-700/80 rounded-xl p-3 min-w-[130px] flex items-center gap-3">
              <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] text-slate-400 font-medium uppercase">Time Complexity</p>
                <p className="font-mono text-sm font-bold text-emerald-300">{time_complexity || 'O(N)'}</p>
              </div>
            </div>
            <div className="flex-1 md:flex-initial bg-slate-800/80 border border-slate-700/80 rounded-xl p-3 min-w-[130px] flex items-center gap-3">
              <div className="p-2 bg-cyan-500/20 text-cyan-400 rounded-lg">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] text-slate-400 font-medium uppercase">Space Complexity</p>
                <p className="font-mono text-sm font-bold text-cyan-300">{space_complexity || 'O(1)'}</p>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Metric Breakdown Bars */}
      <div className="p-6 bg-slate-50/70 border-b border-slate-100">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4 flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-emerald-600" /> Category Performance Score Breakdown
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {categories.map((cat) => {
            const catVal = category_scores[cat.key] !== undefined ? category_scores[cat.key] : cat.defaultVal;
            return (
              <div key={cat.key} className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-sm">
                <div className="flex justify-between items-center text-sm font-semibold text-slate-700 mb-2">
                  <span>{cat.label}</span>
                  <span className="font-mono text-xs font-bold px-2 py-0.5 bg-slate-100 rounded text-slate-600">{catVal}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div 
                    className={`h-full ${cat.color} transition-all duration-500 rounded-full`}
                    style={{ width: `${Math.max(5, Math.min(100, catVal))}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>

        {complexity_notes && (
          <p className="mt-4 text-xs text-slate-600 italic bg-white p-3 rounded-lg border border-slate-200/60">
            <span className="font-semibold text-slate-700">Efficiency Insight:</span> {complexity_notes}
          </p>
        )}
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-slate-200 bg-white px-6">
        <button
          onClick={() => setActiveTab('overview')}
          className={`py-3.5 px-4 text-sm font-medium border-b-2 flex items-center gap-2 transition ${
            activeTab === 'overview'
              ? 'border-emerald-600 text-emerald-700 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Award className="w-4 h-4" /> Overview & Highlights
        </button>
        <button
          onClick={() => setActiveTab('tips')}
          className={`py-3.5 px-4 text-sm font-medium border-b-2 flex items-center gap-2 transition ${
            activeTab === 'tips'
              ? 'border-emerald-600 text-emerald-700 font-semibold'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Lightbulb className="w-4 h-4" /> Actionable Tips ({improvement_tips.length})
        </button>
        {refactored_code && (
          <button
            onClick={() => setActiveTab('code')}
            className={`py-3.5 px-4 text-sm font-medium border-b-2 flex items-center gap-2 transition ${
              activeTab === 'code'
                ? 'border-emerald-600 text-emerald-700 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Code className="w-4 h-4" /> Refactored Solution
          </button>
        )}
      </div>

      {/* Tab Contents */}
      <div className="p-6">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Strengths */}
            <div className="bg-emerald-50/50 border border-emerald-200/60 rounded-xl p-5">
              <h4 className="text-emerald-800 font-bold text-base flex items-center gap-2 mb-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" /> Key Strengths
              </h4>
              {strengths.length > 0 ? (
                <ul className="space-y-2.5">
                  {strengths.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 flex-shrink-0"></span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500 italic">No specific strengths highlighted.</p>
              )}
            </div>

            {/* Weaknesses */}
            <div className="bg-amber-50/50 border border-amber-200/60 rounded-xl p-5">
              <h4 className="text-amber-800 font-bold text-base flex items-center gap-2 mb-3">
                <AlertTriangle className="w-5 h-5 text-amber-600" /> Areas for Improvement
              </h4>
              {weaknesses.length > 0 ? (
                <ul className="space-y-2.5">
                  {weaknesses.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 flex-shrink-0"></span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500 italic">No major flaws identified!</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'tips' && (
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
              <Zap className="w-4 h-4 text-emerald-600" /> Recommendations to reach the next rank:
            </h4>
            {improvement_tips.map((tip, idx) => (
              <div key={idx} className="flex items-start gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200/80">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs flex-shrink-0">
                  {idx + 1}
                </span>
                <p className="text-sm text-slate-700 font-medium leading-relaxed pt-0.5">{tip}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'code' && refactored_code && (
          <div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-600" /> Recommended AI Refactored Code
              </span>
              <button
                onClick={handleCopyCode}
                className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy Code
                  </>
                )}
              </button>
            </div>
            <div className="relative rounded-xl overflow-hidden bg-slate-900 border border-slate-800 shadow-inner">
              <pre className="p-4 text-sm font-mono text-emerald-300 overflow-x-auto whitespace-pre-wrap leading-relaxed">
                <code>{refactored_code}</code>
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIAnalysisResult;
