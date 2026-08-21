import React, { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { submissionsAPI, challengesAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';
import AIAnalysisResult from '../components/AIAnalysisResult';
import {
  ArrowLeft,
  Play,
  Upload,
  Terminal,
  Sparkles,
  RotateCcw,
  Code2,
  FileCode,
  Layers,
  HelpCircle,
  AlertCircle,
  CheckCircle,
  FileText,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  XCircle
} from 'lucide-react';

const STARTER_SNIPPETS = {
  python: `# Write your Python solution here\n`,
  javascript: `// Write your JavaScript solution here\n`,
  java: `public class Main {\n    public static void main(String[] args) {\n        // Write your Java code here\n    }\n}\n`,
  cpp: `#include <iostream>\n\nint main() {\n    // Write your C++ code here\n    return 0;\n}\n`,
  c: `#include <stdio.h>\n\nint main() {\n    // Write your C code here\n    return 0;\n}\n`,
  go: `package main\n\nimport "fmt"\n\nfunc main() {\n    // Write your Go code here\n}\n`,
  rust: `fn main() {\n    // Write your Rust code here\n}\n`,
  typescript: `// Write your TypeScript code here\n`
};

const Submit = () => {
  const navigate = useNavigate();
  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState('');
  const [source, setSource] = useState('free_submission');
  const [problemStatement, setProblemStatement] = useState('');
  const [testCases, setTestCases] = useState([]);
  const [stdin, setStdin] = useState('');           // lines already committed
  const [currentInput, setCurrentInput] = useState(''); // typed but not committed
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [activeRightTab, setActiveRightTab] = useState('terminal');
  const terminalInputRef = useRef(null);
  const terminalBodyRef = useRef(null);
  
  // Daily challenge function signature data
  const [functionName, setFunctionName] = useState('');
  const [parameters, setParameters] = useState([]);
  const [returnType, setReturnType] = useState('');
  const [starterCodes, setStarterCodes] = useState([]);

  // Clear result when switching modes or when code changes
  useEffect(() => {
    setResult(null);
    setError('');
    setStdin('');
    setCurrentInput('');
  }, [source, language]);

  // Load starter code when daily challenge data is loaded
  useEffect(() => {
    if (source === 'daily_challenge' && starterCodes.length > 0 && !code) {
      const starter = starterCodes.find(s => s.language === language || s.language === language.replace('javascript', 'js'));
      if (starter) {
        setCode(starter.code);
      }
    }
  }, [starterCodes, language, source, code]);

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    // Load starter code for the new language if available from daily challenge
    if (source === 'daily_challenge' && starterCodes.length > 0) {
      const starter = starterCodes.find(s => s.language === newLang || s.language === newLang.replace('javascript', 'js'));
      if (starter) {
        setCode(starter.code);
      }
    }
  };
  
  const handleLoadSample = () => {
    if (source === 'daily_challenge' && starterCodes.length > 0) {
      // Load starter code for current language from daily challenge
      const starter = starterCodes.find(s => s.language === language || s.language === language.replace('javascript', 'js'));
      if (starter) {
        setCode(starter.code);
      } else {
        setCode(STARTER_SNIPPETS[language] || '');
      }
    } else {
      setCode(STARTER_SNIPPETS[language] || '');
    }
  };
  
  const handleClearCode = () => {
    if (window.confirm('Are you sure you want to clear your code?')) {
      setCode('');
    }
  };

  // Commit a typed line into stdin on Enter
  const handleInputKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const newLine = currentInput;
      setStdin(prev => prev ? prev + '\n' + newLine : newLine);
      setCurrentInput('');
    }
  };

  // Clear terminal history & stdin
  const handleClearTerminal = () => {
    setStdin('');
    setCurrentInput('');
    setResult(null);
  };

  // Auto-scroll terminal to bottom
  useEffect(() => {
    if (terminalBodyRef.current) {
      terminalBodyRef.current.scrollTop = terminalBodyRef.current.scrollHeight;
    }
  }, [stdin, result, currentInput]);

  // Fetch daily challenge when source is daily_challenge
  useEffect(() => {
    if (source === 'daily_challenge') {
      challengesAPI.getToday()
        .then(res => {
          if (res.data && res.data.problem_text) {
            setProblemStatement(res.data.problem_text);
            setTestCases(res.data.test_cases || []);
            // Set function signature data if available
            setFunctionName(res.data.function_name || '');
            setParameters(res.data.parameters || []);
            setReturnType(res.data.return_type || '');
            setStarterCodes(res.data.starter_code || []);
          } else {
            setProblemStatement("Failed to load problem statement. Please try again.");
            setTestCases([]);
            setFunctionName('');
            setParameters([]);
            setReturnType('');
            setStarterCodes([]);
          }
        })
        .catch(err => {
          console.error('Failed to fetch daily challenge', err);
          setProblemStatement("Error fetching daily challenge. Please check your connection or backend server.");
          setTestCases([]);
          setFunctionName('');
          setParameters([]);
          setReturnType('');
          setStarterCodes([]);
        });
    }
  }, [source]);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!code.trim() || loading) return;

    setError('');
    setLoading(true);
    setResult(null); // Clear any previous results before new submission

    try {
      const response = await submissionsAPI.submit({
        language,
        code_text: code,
        source,
        problem_statement: source === 'daily_challenge' ? problemStatement : undefined,
        stdin,
      });
      setResult(response.data);
      setActiveRightTab('terminal'); // always show terminal first so user sees I/O
    } catch (err) {
      const errorDetail = err.response?.data?.detail;
      if (Array.isArray(errorDetail)) {
        setError(errorDetail.map(e => e.msg).join(', '));
      } else {
        setError(errorDetail || 'Submission failed. Please check your network connection.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Ctrl+Enter global shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') handleSubmit();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, language, source, problemStatement, stdin, loading]);

  const committedLines = stdin ? stdin.split('\n') : [];

  return (
    <div className="min-h-screen bg-slate-950 text-zinc-100 flex flex-col font-sans">

      {/* Header */}
      <header className="bg-zinc-900/90 backdrop-blur border-b border-zinc-800 sticky top-0 z-50">
        <div className="max-w-[1700px] mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2 text-zinc-400 hover:text-violet-400 transition text-sm font-semibold bg-zinc-800/60 hover:bg-zinc-800 px-3 py-1.5 rounded-lg border border-zinc-700/60"
            >
              <ArrowLeft className="w-4 h-4" /> Dashboard
            </button>
            <div className="h-5 w-px bg-zinc-800 hidden sm:block" />
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-violet-500/10 text-violet-400 rounded-lg">
                <Code2 className="w-5 h-5" />
              </div>
              <h1 className="text-lg font-bold bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
                Code Mentorship Studio
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:flex items-center gap-1.5 text-xs text-zinc-400 bg-zinc-800/80 px-2.5 py-1 rounded border border-zinc-700/80">
              <span className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
              <kbd className="font-mono text-zinc-300">Ctrl + Enter</kbd> to run
            </span>
            <button
              onClick={handleSubmit}
              disabled={loading || !code.trim()}
              className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white px-5 py-2 rounded-lg font-semibold text-sm shadow-lg shadow-emerald-900/30 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" /> Submit &amp; Analyze
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Workbench */}
      <main className="flex-1 max-w-[1700px] w-full mx-auto p-4 lg:p-6 gap-6 grid grid-cols-1 lg:grid-cols-2">

        {/* ── Editor Section ── */}
        <section className="flex flex-col gap-4">

          {/* Controls */}
          <div className="bg-zinc-900/80 border border-zinc-800/90 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold uppercase text-zinc-400 flex items-center gap-1.5">
                <FileCode className="w-4 h-4 text-violet-400" /> Language:
              </label>
              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="bg-zinc-800 text-emerald-300 font-mono text-sm px-3 py-1.5 rounded-lg border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-violet-500 cursor-pointer"
              >
                <option value="python">Python 3</option>
                <option value="javascript">JavaScript (Node.js)</option>
                <option value="typescript">TypeScript</option>
                <option value="java">Java</option>
                <option value="cpp">C++ 17</option>
                <option value="c">C</option>
                <option value="go">Go</option>
                <option value="rust">Rust</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs font-bold uppercase text-zinc-400 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-amber-400" /> Mode:
              </label>
              <div className="flex bg-zinc-800 p-1 rounded-lg border border-zinc-700/80">
                <button
                  type="button"
                  onClick={() => setSource('free_submission')}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition ${source === 'free_submission' ? 'bg-violet-600 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'}`}
                >
                  Free Practice
                </button>
                <button
                  type="button"
                  onClick={() => setSource('daily_challenge')}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition ${source === 'daily_challenge' ? 'bg-amber-600 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'}`}
                >
                  Daily Challenge
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button type="button" onClick={handleLoadSample}
                className="text-xs text-zinc-400 hover:text-violet-400 px-2.5 py-1 bg-zinc-800/80 hover:bg-zinc-800 rounded border border-zinc-700/60 transition flex items-center gap-1">
                <FileText className="w-3.5 h-3.5" /> Sample
              </button>
              <button type="button" onClick={handleClearCode}
                className="text-xs text-zinc-400 hover:text-rose-400 px-2.5 py-1 bg-zinc-800/80 hover:bg-zinc-800 rounded border border-zinc-700/60 transition flex items-center gap-1">
                <RotateCcw className="w-3.5 h-3.5" /> Clear
              </button>
            </div>
          </div>

          {/* Problem statement (only for free submission mode) */}
          {source === 'free_submission' && (
            <div className="bg-indigo-950/40 border border-indigo-500/30 rounded-xl p-4">
              <label className="block text-xs font-bold uppercase tracking-wider text-indigo-300 mb-2 flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-amber-400" /> Problem Statement (Optional)
              </label>
              <textarea
                value={problemStatement}
                onChange={(e) => setProblemStatement(e.target.value)}
                className="w-full bg-zinc-900/90 text-zinc-200 text-sm px-3.5 py-2.5 rounded-lg border border-indigo-500/40 focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-slate-500"
                rows="6"
                placeholder="Describe the problem, input/output requirements, and constraints..."
              />
            </div>
          )}

          {/* Function Signature (only for daily challenge mode) */}
          {source === 'daily_challenge' && functionName && (
            <div className="bg-violet-950/40 border border-violet-500/30 rounded-xl p-4">
              <label className="block text-xs font-bold uppercase tracking-wider text-violet-300 mb-2 flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-violet-400" /> Function Signature
              </label>
              <div className="bg-zinc-900/90 rounded-lg p-3 border border-violet-500/40">
                <code className="text-sm text-zinc-200 font-mono">
                  {returnType} {functionName}(
                  {parameters.map((p, i) => (
                    <span key={i}>
                      {i > 0 && ', '}
                      <span className="text-emerald-400">{p.type}</span> {p.name}
                    </span>
                  ))}
                  )
                </code>
              </div>
              {parameters.length > 0 && (
                <div className="mt-3 space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Parameters:</span>
                  {parameters.map((p, i) => (
                    <div key={i} className="text-xs text-zinc-300 flex items-start gap-2">
                      <span className="text-emerald-400 font-mono">{p.type}</span>
                      <span className="font-semibold">{p.name}</span>
                      {p.description && <span className="text-zinc-500">- {p.description}</span>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Monaco Editor */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl flex flex-col">
            <div className="bg-zinc-900 px-4 py-2.5 border-b border-zinc-800/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                <div className="w-3 h-3 rounded-full bg-violet-500/80" />
                <span className="text-xs font-mono text-zinc-400 ml-2">
                  main.{language === 'python' ? 'py' : language === 'javascript' ? 'js' : language === 'typescript' ? 'ts' : language}
                </span>
              </div>
              <span className="text-[11px] font-mono text-slate-500">Monaco VS Code Engine</span>
            </div>
            <div className="relative h-[450px]">
              <Editor
                height="100%"
                language={language}
                value={code}
                onChange={(value) => setCode(value || '')}
                theme="vs-dark"
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  lineNumbers: 'on',
                  roundedSelection: true,
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  padding: { top: 12, bottom: 12 }
                }}
              />
            </div>
          </div>

          {error && (
            <div className="bg-rose-950/60 border border-rose-500/50 text-rose-300 px-4 py-3 rounded-xl flex items-start gap-3 text-sm">
              <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-rose-200">Submission Alert</p>
                <p className="text-xs mt-0.5">{error}</p>
              </div>
            </div>
          )}
        </section>

        {/* ── RIGHT SIDE: Problem/Test Cases (before) or Terminal (after) ── */}
        <section className="flex flex-col gap-6">
          {!result ? (
            /* Before submission: Show problem statement and test cases */
            <>
              {/* Problem Statement */}
              {source === 'daily_challenge' && (
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
                  <div className="bg-slate-950 px-4 py-2.5 border-b border-zinc-800 flex items-center justify-between">
                    <span className="text-xs font-mono text-zinc-400 flex items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-amber-400" /> Problem Statement
                    </span>
                  </div>
                  <div className="p-4">
                    <textarea
                      value={problemStatement}
                      onChange={(e) => setProblemStatement(e.target.value)}
                      className="w-full bg-zinc-900/90 text-zinc-200 text-sm px-3.5 py-2.5 rounded-lg border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-violet-500 placeholder-slate-500 resize-none"
                      rows="8"
                      placeholder="Problem description will appear here..."
                      readOnly={source === 'daily_challenge'}
                    />
                  </div>
                </div>
              )}

              {/* Test Cases */}
              {source === 'daily_challenge' && testCases && testCases.length > 0 && (
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
                  <div className="bg-slate-950 px-4 py-2.5 border-b border-zinc-800 flex items-center justify-between">
                    <span className="text-xs font-mono text-zinc-400 flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-sky-400" /> Test Cases
                    </span>
                    <span className="text-[11px] font-mono text-zinc-500">{testCases.length} cases</span>
                  </div>
                  <div className="p-4 space-y-3 max-h-[400px] overflow-y-auto">
                    {testCases.map((test, idx) => (
                      <div key={idx} className="bg-slate-950/50 rounded-lg p-3 border border-zinc-800">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-bold text-zinc-500">Test Case {idx + 1}</span>
                        </div>
                        <div className="grid grid-cols-1 gap-3 text-xs">
                          <div>
                            <span className="text-zinc-500 font-semibold">Input:</span>
                            <pre className="text-zinc-300 mt-1 bg-zinc-900/50 p-2 rounded overflow-x-auto">
                              {test.input ? JSON.stringify(test.input, null, 2) : '(No input)'}
                            </pre>
                          </div>
                          <div>
                            <span className="text-zinc-500 font-semibold">Expected Output:</span>
                            <pre className="text-zinc-300 mt-1 bg-zinc-900/50 p-2 rounded overflow-x-auto">{test.expected_output}</pre>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Free submission info */}
              {source === 'free_submission' && (
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
                  <div className="bg-slate-950 px-4 py-2.5 border-b border-zinc-800 flex items-center justify-between">
                    <span className="text-xs font-mono text-zinc-400 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-violet-400" /> Free Practice
                    </span>
                  </div>
                  <div className="p-4">
                    <div className="flex flex-col items-center justify-center text-zinc-500 py-8">
                      <Code2 className="w-12 h-12 text-zinc-700 mb-4" />
                      <p className="text-sm">Free Practice Mode</p>
                      <p className="text-xs mt-2">Write and execute any code you want</p>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            /* After submission: Show terminal and AI review */
            <>
              {/* Console Terminal */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden flex flex-col">
                {/* Terminal title bar */}
                <div className="bg-slate-950 px-4 py-2.5 border-b border-zinc-800 flex items-center justify-between">
                  <span className="text-xs font-mono text-zinc-400 flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-sky-400" /> Console Terminal
                    {result?.execution && (
                      <span className={`w-2 h-2 rounded-full ${result.execution.success ? 'bg-violet-400' : 'bg-rose-500'}`} />
                    )}
                  </span>
                  <div className="flex items-center gap-3">
                    {result?.execution?.exit_code !== undefined && (
                      <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded border ${result.execution.success ? 'bg-emerald-950 text-violet-400 border-violet-800' : 'bg-rose-950 text-rose-400 border-rose-800'}`}>
                        Exit {result.execution.exit_code}
                      </span>
                    )}
                    <button
                      onClick={handleClearTerminal}
                      title="Clear terminal"
                      className="text-slate-500 hover:text-rose-400 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Terminal scrollable body */}
                <div
                  ref={terminalBodyRef}
                  className="flex-1 overflow-y-auto p-4 font-mono text-sm bg-slate-950/90 space-y-1 leading-relaxed min-h-[400px]"
                  onClick={() => terminalInputRef.current?.focus()}
                >
                  {/* Committed stdin lines */}
                  {committedLines.map((line, i) => (
                    <div key={i} className="flex items-center gap-2 text-cyan-300">
                      <span className="text-slate-500 select-none">$</span>
                      <span>{line || <span className="opacity-0">_</span>}</span>
                    </div>
                  ))}

                  {/* After execution: divider + output */}
                  {result?.execution && (
                    <>
                      {committedLines.length > 0 && (
                        <div className="my-2 border-t border-zinc-800/70 pt-1">
                          <span className="text-[10px] uppercase tracking-widest text-slate-600">— output —</span>
                        </div>
                      )}
                      {result.execution.success ? (
                        <div className="text-violet-400 whitespace-pre-wrap flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 text-violet-500 flex-shrink-0 mt-0.5" />
                          <span>{result.execution.output || 'Executed successfully — no output.'}</span>
                        </div>
                      ) : (
                        <div className="text-rose-400 whitespace-pre-wrap flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                          <span>{result.execution.output || result.execution.error || 'Execution encountered an error.'}</span>
                        </div>
                      )}

                      {/* Test Results Display */}
                      {result?.test_results && result.test_results.length > 0 && (
                        <>
                          <div className="my-3 border-t border-zinc-800/70 pt-2">
                            <span className="text-[10px] uppercase tracking-widest text-slate-600">— test results —</span>
                          </div>
                          {result.test_results.map((testResult, idx) => (
                            <div key={idx} className={`mb-2 p-2 rounded border ${
                              testResult.passed
                                ? 'bg-emerald-950/30 border-emerald-500/30'
                                : 'bg-rose-950/30 border-rose-500/30'
                            }`}>
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-xs font-bold text-zinc-300">Test Case {testResult.test_case}</span>
                                {testResult.passed ? (
                                  <span className="flex items-center gap-1 text-xs font-bold text-emerald-400">
                                    <CheckCircle className="w-3 h-3" /> Passed
                                  </span>
                                ) : (
                                  <span className="flex items-center gap-1 text-xs font-bold text-rose-400">
                                    ✗ Failed
                                  </span>
                                )}
                              </div>
                              {!testResult.passed && (
                                <div className="text-xs mt-1 space-y-1">
                                  <div>
                                    <span className="text-zinc-500">Expected: </span>
                                    <span className="text-zinc-300">{testResult.expected_output}</span>
                                  </div>
                                  <div>
                                    <span className="text-zinc-500">Actual: </span>
                                    <span className="text-zinc-300">{testResult.actual_output || 'No output'}</span>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                          <div className={`mt-2 p-2 rounded-lg border ${
                            result.all_tests_passed
                              ? 'bg-emerald-950/30 border-emerald-500/30'
                              : 'bg-rose-950/30 border-rose-500/30'
                          }`}>
                            <p className={`text-xs font-bold ${
                              result.all_tests_passed ? 'text-emerald-400' : 'text-rose-400'
                            }`}>
                              {result.all_tests_passed
                                ? '✓ All test cases passed!'
                                : `✗ ${result.test_results.filter(r => r.passed).length}/${result.test_results.length} test cases passed`
                              }
                            </p>
                          </div>
                        </>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* AI Mentor Review */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
                <div className="bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2.5 border-b border-zinc-800 flex items-center justify-between">
                  <span className="text-xs font-mono text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-300" /> AI Mentor Review
                  </span>
                </div>
                <div className="p-4">
                  {result?.ai_review ? (
                    <AIAnalysisResult aiReview={result.ai_review} language={language} executionSuccess={result?.execution?.success} />
                  ) : (
                    <div className="text-center text-zinc-400 text-sm">
                      AI analysis not available
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </section>

      </main>
    </div>
  );
};

export default Submit;
