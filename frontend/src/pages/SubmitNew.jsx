import React, { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { submissionsAPI, challengesAPI } from '../services/api';
import { useNavigate, useLocation } from 'react-router-dom';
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

const DIFFICULTY_COLORS = {
  Easy: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  Medium: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  Hard: 'bg-rose-500/10 text-rose-400 border-rose-500/20'
};

const SubmitNew = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState('');
  const [source, setSource] = useState(location.state?.source || 'free_submission');
  const [problemStatement, setProblemStatement] = useState('');
  const [testCases, setTestCases] = useState([]);
  const [loading, setLoading] = useState(false);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  
  // Console state
  const [activeTab, setActiveTab] = useState('testresult');
  const [consoleOutput, setConsoleOutput] = useState('');
  const [errorOutput, setErrorOutput] = useState('');
  
  // Daily challenge function signature data
  const [functionName, setFunctionName] = useState('');
  const [parameters, setParameters] = useState([]);
  const [returnType, setReturnType] = useState('');
  const [starterCodes, setStarterCodes] = useState([]);
  const [challengeTitle, setChallengeTitle] = useState('');
  const [challengeDifficulty, setChallengeDifficulty] = useState('');
  
  // Expanded test cases
  const [expandedTestCases, setExpandedTestCases] = useState({});
  
  // Custom test case
  const [customTestCase, setCustomTestCase] = useState({ input: '', expected: '' });
  const [showCustomInput, setShowCustomInput] = useState(false);

  // Clear result when switching modes or when code changes
  useEffect(() => {
    setResult(null);
    setError('');
    setConsoleOutput('');
    setErrorOutput('');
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

  // Fetch daily challenge when source is daily_challenge
  useEffect(() => {
    if (source === 'daily_challenge') {
      console.log('Fetching daily challenge...');
      challengesAPI.getToday()
        .then(res => {
          console.log('Daily challenge response:', res.data);
          if (res.data && res.data.problem_text) {
            setProblemStatement(res.data.problem_text);
            setTestCases(res.data.test_cases || []);
            setFunctionName(res.data.function_name || '');
            setParameters(res.data.parameters || []);
            setReturnType(res.data.return_type || '');
            setStarterCodes(res.data.starter_code || []);
            setChallengeTitle(res.data.title || 'Daily Challenge');
            setChallengeDifficulty(res.data.difficulty || 'Medium');
            console.log('Daily challenge loaded successfully');
          } else {
            setProblemStatement("Failed to load problem statement. Please try again.");
            setTestCases([]);
            setFunctionName('');
            setParameters([]);
            setReturnType('');
            setStarterCodes([]);
            setChallengeTitle('Daily Challenge');
            setChallengeDifficulty('Medium');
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
          setChallengeTitle('Daily Challenge');
          setChallengeDifficulty('Medium');
        });
    }
  }, [source]);

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    if (source === 'daily_challenge' && starterCodes.length > 0) {
      const starter = starterCodes.find(s => s.language === newLang || s.language === newLang.replace('javascript', 'js'));
      if (starter) {
        setCode(starter.code);
      }
    }
  };
  
  const handleLoadSample = () => {
    if (source === 'daily_challenge' && starterCodes.length > 0) {
      const starter = starterCodes.find(s => s.language === language || s.language === language.replace('javascript', 'js'));
      if (starter) {
        setCode(starter.code);
      } else {
        setCode('# Write your solution here\n');
      }
    } else {
      setCode('# Write your solution here\n');
    }
  };
  
  const handleClearCode = () => {
    if (window.confirm('Are you sure you want to clear your code?')) {
      setCode('');
    }
  };

  const handleRunCode = async () => {
    setRunning(true);
    setActiveTab('testresult');
    setResult(null);
    setConsoleOutput('');
    setErrorOutput('');
    
    try {
      const response = await submissionsAPI.submit({
        language,
        code_text: code,
        source: source === 'daily_challenge' ? 'daily_challenge' : 'free_submission',
        problem_statement: source === 'daily_challenge' ? problemStatement : undefined,
        test_cases: testCases.filter(tc => !tc.is_hidden)
      });
      
      setResult(response.data);
      if (response.data.execution) {
        setConsoleOutput(response.data.execution.output || '');
        setErrorOutput(response.data.execution.error || '');
      }
    } catch (err) {
      console.error('Error running code:', err);
      setErrorOutput(err.response?.data?.detail || 'Execution failed');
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
        source: source === 'daily_challenge' ? 'daily_challenge' : 'free_submission',
        problem_statement: source === 'daily_challenge' ? problemStatement : undefined,
        test_cases: testCases
      });
      
      setResult(response.data);
      
      if (response.data.all_tests_passed) {
        alert('🎉 Accepted! All test cases passed.');
      } else {
        alert('❌ Wrong Answer. Some test cases failed.');
      }
    } catch (err) {
      console.error('Error submitting:', err);
      setErrorOutput(err.response?.data?.detail || 'Submission failed');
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
      try {
        const inputObj = JSON.parse(customTestCase.input);
        setTestCases([...testCases, {
          input: inputObj,
          expected_output: customTestCase.expected,
          is_custom: true
        }]);
        setCustomTestCase({ input: '', expected: '' });
        setShowCustomInput(false);
      } catch (e) {
        alert('Invalid JSON input. Please enter valid JSON.');
      }
    }
  };

  const handleRemoveCustomTestCase = (index) => {
    setTestCases(testCases.filter((_, i) => i !== index));
  };

  // Ctrl+Enter global shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') handleRunCode();
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'Enter') handleSubmit();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [code, language, source, testCases]);

  return (
    <div className="min-h-screen bg-slate-950 text-zinc-100 font-sans flex flex-col">
      {/* Header */}
      <header className="bg-zinc-900/90 backdrop-blur border-b border-zinc-800 sticky top-0 z-50">
        <div className="max-w-[1800px] mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2 text-zinc-400 hover:text-violet-400 transition text-sm font-semibold"
            >
              <ArrowLeft className="w-4 h-4" /> Dashboard
            </button>
            <div className="h-5 w-px bg-zinc-800" />
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-violet-500/10 text-violet-400 rounded-lg">
                <Code2 className="w-5 h-5" />
              </div>
              <h1 className="text-lg font-bold text-zinc-200">
                {source === 'daily_challenge' ? challengeTitle : 'Free Practice Studio'}
              </h1>
              {source === 'daily_challenge' && challengeDifficulty && (
                <span className={`px-2 py-1 text-xs font-bold uppercase rounded border ${DIFFICULTY_COLORS[challengeDifficulty]}`}>
                  {challengeDifficulty}
                </span>
              )}
            </div>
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
        {source === 'daily_challenge' && (
          <div className="w-[450px] flex-shrink-0 border-r border-zinc-800 overflow-y-auto bg-zinc-900/50">
            <div className="p-6 space-y-6">
              {/* Function Signature */}
              {functionName && (
                <div>
                  <h3 className="text-sm font-bold text-zinc-300 mb-2 flex items-center gap-2">
                    <Code2 className="w-4 h-4 text-violet-400" /> Function Signature
                  </h3>
                  <div className="bg-zinc-950/50 rounded-lg p-3 border border-zinc-800">
                    <code className="text-sm text-zinc-300 font-mono">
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

              {/* Description */}
              <div>
                <h3 className="text-sm font-bold text-zinc-300 mb-2">Description</h3>
                <p className="text-sm text-zinc-400 leading-relaxed whitespace-pre-wrap">
                  {problemStatement}
                </p>
              </div>

              {/* Test Cases Preview */}
              {testCases.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-zinc-300 mb-2">Examples</h3>
                  <div className="space-y-3">
                    {testCases.slice(0, 2).map((test, idx) => (
                      <div key={idx} className="bg-zinc-950/50 rounded-lg p-3 border border-zinc-800">
                        <p className="text-xs text-zinc-500 mb-2">Example {idx + 1}</p>
                        <div className="space-y-2 text-xs">
                          <div>
                            <span className="text-zinc-500 font-semibold">Input: </span>
                            <span className="text-zinc-300 font-mono">{JSON.stringify(test.input)}</span>
                          </div>
                          <div>
                            <span className="text-zinc-500 font-semibold">Output: </span>
                            <span className="text-zinc-300 font-mono">{test.expected_output}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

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
                  {result?.test_results ? (
                    <>
                      {result.test_results.map((testResult, idx) => (
                        <div key={idx} className={`rounded-lg p-3 border ${
                          testResult.passed
                            ? 'bg-emerald-950/30 border-emerald-500/30'
                            : 'bg-rose-950/30 border-rose-500/30'
                        }`}>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-zinc-300">Test Case {testResult.test_case}</span>
                            {testResult.passed ? (
                              <CheckCircle className="w-4 h-4 text-emerald-400" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-400" />
                            )}
                          </div>
                          {!testResult.passed && (
                            <div className="text-xs space-y-1">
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
                            : `✗ ${result.test_results.filter(r => r.passed).length}/${result.test_results.length} test cases passed`}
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
        {source === 'daily_challenge' && (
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
        )}

        {/* Free Practice Panel */}
        {source === 'free_submission' && (
          <div className="w-[400px] flex-shrink-0 border-l border-zinc-800 overflow-y-auto bg-zinc-900/50">
            <div className="p-4 space-y-4">
              <h3 className="text-sm font-bold text-zinc-300 flex items-center gap-2">
                <FileCode className="w-4 h-4 text-violet-400" /> Free Practice
              </h3>
              <div className="bg-zinc-950/50 rounded-lg p-3 border border-zinc-800">
                <label className="block text-xs text-zinc-500 mb-2">Problem Statement (Optional)</label>
                <textarea
                  value={problemStatement}
                  onChange={(e) => setProblemStatement(e.target.value)}
                  className="w-full bg-zinc-900 text-zinc-300 text-xs px-2 py-1.5 rounded border border-zinc-700 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
                  rows={8}
                  placeholder="Describe the problem you're working on..."
                />
              </div>
              <div className="flex flex-col items-center justify-center text-zinc-500 py-8">
                <Code2 className="w-12 h-12 text-zinc-700 mb-4" />
                <p className="text-sm">Free Practice Mode</p>
                <p className="text-xs mt-2">Write and execute any code you want</p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* AI Review Panel (shown after submission) */}
      {result?.ai_review && (
        <div className="fixed bottom-0 right-0 w-96 h-96 bg-zinc-900 border border-zinc-800 rounded-tl-2xl shadow-2xl flex flex-col z-50">
          <div className="bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2.5 border-b border-zinc-800 flex items-center justify-between">
            <span className="text-xs font-mono text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-300" /> AI Mentor Review
            </span>
            <button
              onClick={() => setResult({ ...result, ai_review: null })}
              className="text-white/80 hover:text-white transition"
            >
              <XCircle className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <AIAnalysisResult aiReview={result.ai_review} language={language} executionSuccess={result?.execution?.success} />
          </div>
        </div>
      )}
    </div>
  );
};

export default SubmitNew;
