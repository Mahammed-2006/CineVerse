import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { problemsAPI, submissionsAPI } from '../services/api';
import {
  ArrowLeft,
  Play,
  Upload,
  Terminal,
  RotateCcw,
  FileText,
  Code2,
  CheckCircle,
  XCircle,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2
} from 'lucide-react';

const DIFFICULTY_COLORS = {
  Easy: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  Medium: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  Hard: 'bg-rose-500/10 text-rose-400 border-rose-500/20'
};

const LANGUAGE_FILE_EXTENSIONS = {
  python: 'py',
  javascript: 'js',
  typescript: 'ts',
  java: 'java',
  cpp: 'cpp',
  c: 'c',
  go: 'go',
  rust: 'rs'
};

const Solve = () => {
  const { titleSlug } = useParams();
  const navigate = useNavigate();
  
  const [problem, setProblem] = useState(null);
  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // Test cases state
  const [testCases, setTestCases] = useState([]);
  const [customTestCase, setCustomTestCase] = useState({ input: '', expected: '' });
  const [showCustomInput, setShowCustomInput] = useState(false);
  
  // Console state
  const [activeTab, setActiveTab] = useState('testresult');
  const [testResults, setTestResults] = useState(null);
  const [consoleOutput, setConsoleOutput] = useState('');
  const [errorOutput, setErrorOutput] = useState('');
  
  // Expanded test cases
  const [expandedTestCases, setExpandedTestCases] = useState({});

  useEffect(() => {
    fetchProblem();
  }, [titleSlug]);

  useEffect(() => {
    if (problem && problem.starter_code) {
      loadStarterCode();
    }
  }, [problem, language]);

  const fetchProblem = async () => {
    setLoading(true);
    try {
      const response = await problemsAPI.getProblemBySlug(titleSlug);
      setProblem(response.data);
      setTestCases(response.data.test_cases || []);
    } catch (error) {
      console.error('Error fetching problem:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStarterCode = () => {
    const starter = problem.starter_code.find(s => s.language === language);
    if (starter) {
      setCode(starter.code);
    } else {
      // Fallback to Python if no starter code for selected language
      const pythonStarter = problem.starter_code.find(s => s.language === 'python');
      setCode(pythonStarter ? pythonStarter.code : '');
    }
  };

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
  };

  const handleLoadSample = () => {
    loadStarterCode();
  };

  const handleClearCode = () => {
    if (window.confirm('Are you sure you want to clear your code?')) {
      setCode('');
    }
  };

  const handleRunCode = async () => {
    setRunning(true);
    setActiveTab('testresult');
    setTestResults(null);
    setConsoleOutput('');
    setErrorOutput('');
    
    try {
      const response = await submissionsAPI.submit({
        language,
        code_text: code,
        source: 'problem_solve',
        problem_id: problem.id,
        test_cases: testCases.filter(tc => !tc.is_hidden)
      });
      
      setTestResults(response.data.test_results);
      if (response.data.execution) {
        setConsoleOutput(response.data.execution.output || '');
        setErrorOutput(response.data.execution.error || '');
      }
    } catch (error) {
      console.error('Error running code:', error);
      setErrorOutput(error.response?.data?.detail || 'Execution failed');
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setActiveTab('testresult');
    
    try {
      const response = await submissionsAPI.submit({
        language,
        code_text: code,
        source: 'problem_submit',
        problem_id: problem.id,
        test_cases: testCases // Include all test cases (hidden ones too)
      });
      
      setTestResults(response.data.test_results);
      
      if (response.data.all_tests_passed) {
        alert('🎉 Accepted! All test cases passed.');
      } else {
        alert('❌ Wrong Answer. Some test cases failed.');
      }
    } catch (error) {
      console.error('Error submitting:', error);
      setErrorOutput(error.response?.data?.detail || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleTestCase = (index) => {
    setExpandedTestCases(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const handleAddCustomTestCase = () => {
    if (customTestCase.input && customTestCase.expected) {
      setTestCases([...testCases, {
        input: JSON.parse(customTestCase.input),
        expected_output: customTestCase.expected,
        is_custom: true
      }]);
      setCustomTestCase({ input: '', expected: '' });
      setShowCustomInput(false);
    }
  };

  const handleRemoveCustomTestCase = (index) => {
    setTestCases(testCases.filter((_, i) => i !== index));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-zinc-400">
        <div className="w-8 h-8 border-4 border-zinc-700 border-t-violet-500 rounded-full animate-spin mb-4" />
        <p className="font-semibold tracking-wide animate-pulse">Loading Problem...</p>
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-zinc-400">
        <AlertCircle className="w-12 h-12 text-rose-500 mb-4" />
        <p className="font-semibold">Problem not found</p>
        <button
          onClick={() => navigate('/problems')}
          className="mt-4 text-violet-400 hover:text-violet-300"
        >
          Back to Problems
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-zinc-100 font-sans flex flex-col">
      {/* Header */}
      <header className="bg-zinc-900/90 backdrop-blur border-b border-zinc-800 sticky top-0 z-50">
        <div className="max-w-[1800px] mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/problems')}
              className="flex items-center gap-2 text-zinc-400 hover:text-violet-400 transition text-sm font-semibold"
            >
              <ArrowLeft className="w-4 h-4" /> Problems
            </button>
            <div className="h-5 w-px bg-zinc-800" />
            <h1 className="text-lg font-bold text-zinc-200">{problem.title}</h1>
            <span className={`px-2 py-1 text-xs font-bold uppercase rounded border ${DIFFICULTY_COLORS[problem.difficulty]}`}>
              {problem.difficulty}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleRunCode}
              disabled={running || !code.trim()}
              className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-4 py-2 rounded-lg font-semibold text-sm border border-zinc-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {running ? (
                <>
                  <div className="w-4 h-4 border-2 border-zinc-400 border-t-white rounded-full animate-spin" />
                  Running...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-zinc-200" /> Run Code
                </>
              )}
            </button>
            <button
              onClick={handleSubmit}
              disabled={submitting || !code.trim()}
              className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white px-4 py-2 rounded-lg font-semibold text-sm shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" /> Submit
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content - Three Panel Layout */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left Panel - Problem Statement */}
        <div className="w-[450px] flex-shrink-0 border-r border-zinc-800 overflow-y-auto bg-zinc-900/50">
          <div className="p-6 space-y-6">
            {/* Problem Info */}
            <div>
              <h2 className="text-xl font-bold text-zinc-200 mb-3">{problem.title}</h2>
              <div className="flex flex-wrap gap-2 mb-4">
                {problem.tags.map(tag => (
                  <span key={tag} className="px-2 py-1 text-xs bg-zinc-800 text-zinc-400 rounded border border-zinc-700">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <h3 className="text-sm font-bold text-zinc-300 mb-2">Description</h3>
              <p className="text-sm text-zinc-400 leading-relaxed whitespace-pre-wrap">
                {problem.description}
              </p>
            </div>

            {/* Examples */}
            {problem.examples && problem.examples.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-zinc-300 mb-2">Examples</h3>
                <div className="space-y-3">
                  {problem.examples.map((example, idx) => (
                    <div key={idx} className="bg-zinc-950/50 rounded-lg p-3 border border-zinc-800">
                      <p className="text-xs text-zinc-500 mb-2">Example {idx + 1}</p>
                      <div className="space-y-2 text-xs">
                        <div>
                          <span className="text-zinc-500 font-semibold">Input: </span>
                          <span className="text-zinc-300 font-mono">{JSON.stringify(example.input)}</span>
                        </div>
                        <div>
                          <span className="text-zinc-500 font-semibold">Output: </span>
                          <span className="text-zinc-300 font-mono">{JSON.stringify(example.output)}</span>
                        </div>
                        {example.explanation && (
                          <div>
                            <span className="text-zinc-500 font-semibold">Explanation: </span>
                            <span className="text-zinc-400">{example.explanation}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Constraints */}
            {problem.constraints && problem.constraints.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-zinc-300 mb-2">Constraints</h3>
                <ul className="space-y-1">
                  {problem.constraints.map((constraint, idx) => (
                    <li key={idx} className="text-xs text-zinc-400 flex items-start gap-2">
                      <span className="text-zinc-500">•</span>
                      <span>{constraint}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Function Signature */}
            <div>
              <h3 className="text-sm font-bold text-zinc-300 mb-2">Function Signature</h3>
              <div className="bg-zinc-950/50 rounded-lg p-3 border border-zinc-800">
                <code className="text-xs text-zinc-300 font-mono">
                  {problem.return_type} {problem.function_name}(
                  {problem.parameters.map((p, i) => `${p.type} ${p.name}`).join(', ')})
                </code>
              </div>
            </div>
          </div>
        </div>

        {/* Center Panel - Code Editor */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Editor Controls */}
          <div className="bg-zinc-900 border-b border-zinc-800 px-4 py-2 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="bg-zinc-800 text-zinc-200 text-sm px-3 py-1.5 rounded-lg border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-violet-500"
              >
                <option value="python">Python 3</option>
                <option value="javascript">JavaScript</option>
                <option value="typescript">TypeScript</option>
                <option value="java">Java</option>
                <option value="cpp">C++</option>
                <option value="c">C</option>
                <option value="go">Go</option>
                <option value="rust">Rust</option>
              </select>
              <span className="text-xs text-zinc-500 font-mono">
                main.{LANGUAGE_FILE_EXTENSIONS[language]}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleLoadSample}
                className="text-xs text-zinc-400 hover:text-violet-400 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded border border-zinc-700 transition flex items-center gap-1"
              >
                <FileText className="w-3.5 h-3.5" /> Sample
              </button>
              <button
                onClick={handleClearCode}
                className="text-xs text-zinc-400 hover:text-rose-400 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded border border-zinc-700 transition flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Clear
              </button>
            </div>
          </div>

          {/* Monaco Editor */}
          <div className="flex-1">
            <Editor
              height="100%"
              language={language}
              value={code}
              onChange={(value) => setCode(value || '')}
              theme="vs-dark"
              options={{
                minimap: { enabled: true },
                fontSize: 14,
                lineNumbers: 'on',
                roundedSelection: true,
                scrollBeyondLastLine: false,
                automaticLayout: true,
                padding: { top: 12, bottom: 12 },
                wordWrap: 'on'
              }}
            />
          </div>

          {/* Bottom Console Panel */}
          <div className="h-64 bg-zinc-900 border-t border-zinc-800 flex flex-col">
            {/* Console Tabs */}
            <div className="flex border-b border-zinc-800">
              {['testresult', 'console', 'error'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 text-xs font-semibold border-b-2 transition ${
                    activeTab === tab
                      ? 'border-violet-500 text-violet-400 bg-zinc-800/50'
                      : 'border-transparent text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {tab === 'testresult' ? 'Test Result' : tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            {/* Console Content */}
            <div className="flex-1 overflow-y-auto p-4 font-mono text-sm">
              {activeTab === 'testresult' && (
                <div className="space-y-2">
                  {testResults ? (
                    <>
                      {testResults.map((result, idx) => (
                        <div key={idx} className={`rounded-lg p-3 border ${
                          result.passed
                            ? 'bg-emerald-950/30 border-emerald-500/30'
                            : 'bg-rose-950/30 border-rose-500/30'
                        }`}>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-zinc-300">Test Case {result.test_case}</span>
                            {result.passed ? (
                              <CheckCircle className="w-4 h-4 text-emerald-400" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-400" />
                            )}
                          </div>
                          {!result.passed && (
                            <div className="text-xs space-y-1">
                              <div>
                                <span className="text-zinc-500">Expected: </span>
                                <span className="text-zinc-300">{result.expected_output}</span>
                              </div>
                              <div>
                                <span className="text-zinc-500">Actual: </span>
                                <span className="text-zinc-300">{result.actual_output || 'No output'}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                      <div className={`mt-2 p-2 rounded-lg border ${
                        testResults.every(r => r.passed)
                          ? 'bg-emerald-950/30 border-emerald-500/30'
                          : 'bg-rose-950/30 border-rose-500/30'
                      }`}>
                        <p className={`text-xs font-bold ${
                          testResults.every(r => r.passed) ? 'text-emerald-400' : 'text-rose-400'
                        }`}>
                          {testResults.every(r => r.passed)
                            ? '✓ All test cases passed!'
                            : `✗ ${testResults.filter(r => r.passed).length}/${testResults.length} test cases passed`}
                        </p>
                      </div>
                    </>
                  ) : (
                    <p className="text-zinc-500 text-center py-8">
                      Run your code to see test results
                    </p>
                  )}
                </div>
              )}

              {activeTab === 'console' && (
                <div className="text-zinc-300 whitespace-pre-wrap">
                  {consoleOutput || 'No console output'}
                </div>
              )}

              {activeTab === 'error' && (
                <div className="text-rose-400 whitespace-pre-wrap">
                  {errorOutput || 'No errors'}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Panel - Test Cases */}
        <div className="w-[400px] flex-shrink-0 border-l border-zinc-800 overflow-y-auto bg-zinc-900/50">
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-zinc-300 flex items-center gap-2">
                <Terminal className="w-4 h-4" /> Test Cases
              </h3>
              <button
                onClick={() => setShowCustomInput(!showCustomInput)}
                className="text-xs text-zinc-400 hover:text-violet-400 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Custom
              </button>
            </div>

            {/* Custom Test Case Input */}
            {showCustomInput && (
              <div className="bg-zinc-950/50 rounded-lg p-3 border border-zinc-800 space-y-3">
                <div>
                  <label className="block text-xs text-zinc-500 mb-1">Input (JSON)</label>
                  <textarea
                    value={customTestCase.input}
                    onChange={(e) => setCustomTestCase({ ...customTestCase, input: e.target.value })}
                    className="w-full bg-zinc-900 text-zinc-300 text-xs px-2 py-1.5 rounded border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-violet-500"
                    rows={2}
                    placeholder='{"s": "hello"}'
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-500 mb-1">Expected Output</label>
                  <input
                    type="text"
                    value={customTestCase.expected}
                    onChange={(e) => setCustomTestCase({ ...customTestCase, expected: e.target.value })}
                    className="w-full bg-zinc-900 text-zinc-300 text-xs px-2 py-1.5 rounded border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-violet-500"
                    placeholder="olleh"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleAddCustomTestCase}
                    className="flex-1 text-xs bg-violet-600 hover:bg-violet-500 text-white px-3 py-1.5 rounded transition"
                  >
                    Add
                  </button>
                  <button
                    onClick={() => setShowCustomInput(false)}
                    className="flex-1 text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-3 py-1.5 rounded transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Test Cases List */}
            <div className="space-y-2">
              {testCases.map((testCase, idx) => (
                <div key={idx} className="bg-zinc-950/50 rounded-lg border border-zinc-800 overflow-hidden">
                  <button
                    onClick={() => toggleTestCase(idx)}
                    className="w-full px-3 py-2 flex items-center justify-between hover:bg-zinc-800/50 transition"
                  >
                    <span className="text-xs font-semibold text-zinc-300">
                      {testCase.is_custom ? 'Custom' : `Test Case ${idx + 1}`}
                    </span>
                    <div className="flex items-center gap-2">
                      {testCase.is_custom && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveCustomTestCase(idx);
                          }}
                          className="text-zinc-500 hover:text-rose-400 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {expandedTestCases[idx] ? (
                        <ChevronUp className="w-4 h-4 text-zinc-500" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-zinc-500" />
                      )}
                    </div>
                  </button>
                  
                  {expandedTestCases[idx] && (
                    <div className="px-3 py-2 border-t border-zinc-800 space-y-2">
                      <div>
                        <span className="text-xs text-zinc-500 font-semibold">Input:</span>
                        <pre className="text-xs text-zinc-300 mt-1 bg-zinc-900/50 p-2 rounded overflow-x-auto">
                          {JSON.stringify(testCase.input, null, 2)}
                        </pre>
                      </div>
                      <div>
                        <span className="text-xs text-zinc-500 font-semibold">Expected:</span>
                        <pre className="text-xs text-zinc-300 mt-1 bg-zinc-900/50 p-2 rounded overflow-x-auto">
                          {testCase.expected_output}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Solve;
