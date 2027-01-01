
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Code2,
  ArrowLeft,
  Play,
  Send,
  RotateCcw,
  CheckCircle2,
  Terminal,
  FileCode2,
  ChevronDown,
  Clock3,
  Database,
  BookOpen,
  LoaderCircle,
  AlertCircle,
  Lightbulb,
} from 'lucide-react'
import api from '../services/api'

const unwrap = (response) => {
  const body = response?.data ?? response
  return body?.data ?? body?.problem ?? body
}

const normalize = (value) =>
  String(value ?? '').toLowerCase().replace(/[^a-z0-9]/g, '')

const getErrorMessage = (error) => {
  const detail = error?.response?.data?.detail
  const message = error?.response?.data?.message

  if (typeof detail === 'string') return detail

  if (Array.isArray(detail)) {
    return detail
      .map((item) => item.msg || item.message || 'Invalid request')
      .join(', ')
  }

  if (typeof message === 'string') return message

  if (error?.response?.status === 404) {
    return 'This problem could not be found. It may have been deleted or is no longer published.'
  }

  if (error?.code === 'ERR_NETWORK') {
    return 'Cannot connect to the CodeArena backend. Check that the backend server is running.'
  }

  return error?.message || 'Something went wrong. Please try again.'
}

const asText = (value) => {
  if (value === null || value === undefined) return ''
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  return ''
}

const asList = (value) => {
  if (Array.isArray(value)) return value
  if (typeof value === 'string' && value.trim()) {
    return value.split('\n').map((item) => item.trim()).filter(Boolean)
  }
  return []
}

const normalizeProblem = (raw) => {
  const data = raw?.problem ?? raw

  if (!data || typeof data !== 'object' || !data.id) {
    throw new Error('The backend returned an invalid problem response.')
  }

  const statement =
    data.problem_statement ||
    data.statement ||
    data.description ||
    data.content ||
    ''

  const description = asList(statement)

  const rawExamples =
    data.examples ||
    data.sample_test_cases ||
    data.samples ||
    data.test_cases ||
    []

  const examples = Array.isArray(rawExamples)
    ? rawExamples.map((item) => ({
        input: asText(
          item.input ??
          item.stdin ??
          item.input_data ??
          item.sample_input
        ),
        output: asText(
          item.output ??
          item.expected_output ??
          item.expected ??
          item.stdout ??
          item.sample_output
        ),
        explanation: asText(item.explanation),
      }))
    : []

  const constraints = asList(data.constraints)

  return {
    id: data.id,
    title: data.title || 'Untitled Problem',
    slug: data.slug || '',
    difficulty: data.difficulty || 'Easy',
    category: data.category || data.topic || data.tags?.[0] || 'General',
    topic: data.topic || data.category || 'General',
    description,
    statement: asText(statement),
    constraints,
    inputFormat: asText(data.input_format),
    outputFormat: asText(data.output_format),
    timeLimit: data.time_limit_ms ?? data.time_limit ?? 1000,
    memoryLimit: data.memory_limit_mb ?? data.memory_limit ?? 256,
    examples,
    hints: asList(data.hints),
    public: data.is_public ?? data.public ?? true,
    status: data.status || 'published',
  }
}

const getStarterCode = (problem, language) => {
  const title = normalize(problem?.title || problem?.slug)

  if (title.includes('validparentheses')) {
    if (language === 'Python') {
      return `class Solution:
    def isValid(self, s):
        # Write your solution here
        pass`
    }

    if (language === 'JavaScript') {
      return `var isValid = function(s) {
    // Write your solution here

};`
    }

    if (language === 'Java') {
      return `class Solution {
    public boolean isValid(String s) {
        // Write your solution here
        return false;
    }
}`
    }

    if (language === 'C') {
      return `#include <stdio.h>
#include <string.h>
#include <stdbool.h>

int main() {
    char s[100001];

    if (fgets(s, sizeof(s), stdin) == NULL) {
        s[0] = '\\0';
    }

    int stack[100001];
    int top = -1;
    bool valid = true;

    for (int i = 0; s[i] != '\\0' && s[i] != '\\n'; i++) {
        char ch = s[i];

        if (ch == '(' || ch == '{' || ch == '[') {
            stack[++top] = ch;
        } else if (ch == ')' || ch == '}' || ch == ']') {
            if (top == -1) {
                valid = false;
                break;
            }

            char opening = stack[top--];

            if ((ch == ')' && opening != '(') ||
                (ch == '}' && opening != '{') ||
                (ch == ']' && opening != '[')) {
                valid = false;
                break;
            }
        }
    }

    if (top != -1) {
        valid = false;
    }

    printf("%s\\n", valid ? "true" : "false");

    return 0;
}`
    }

    return `class Solution {
public:
    bool isValid(string s) {
        // Write your solution here
        return false;
    }
};`
  }

  if (language === 'Python') {
    return `class Solution:
    def solve(self):
        # Write your solution here
        pass`
  }

  if (language === 'JavaScript') {
    return `var solve = function() {
    // Write your solution here

};`
  }

  if (language === 'Java') {
    return `class Solution {
    public void solve() {
        // Write your solution here
    }
}`
  }

  if (language === 'C') {
    return `#include <stdio.h>

int main() {
    // Write your solution here

    return 0;
}`
  }

  return `class Solution {
public:
    void solve() {
        // Write your solution here
    }
};`
}

const languageAliases = {
  Python: ['python', 'py'],
  JavaScript: ['javascript', 'js', 'node', 'nodejs'],
  Java: ['java'],
  'C++': ['cpp', 'c++', 'cplusplus'],
  C: ['c', 'c-lang', 'clanguage'],
}

const terminalStatuses = [
  'accepted',
  'wrong_answer',
  'wrong answer',
  'time_limit_exceeded',
  'memory_limit_exceeded',
  'runtime_error',
  'compile_error',
  'compilation_error',
  'failed',
  'rejected',
  'error',
  'completed',
]

const getItems = (payload) => {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.items)) return payload.items
  if (Array.isArray(payload?.results)) return payload.results
  if (Array.isArray(payload?.languages)) return payload.languages
  return []
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export default function ProblemDetails() {
  const { id } = useParams()

  const [problem, setProblem] = useState(null)
  const [loadingProblem, setLoadingProblem] = useState(true)
  const [problemError, setProblemError] = useState('')

  const [language, setLanguage] = useState('Python')
  const [code, setCode] = useState('')
  const [activeTab, setActiveTab] = useState('description')

  const [output, setOutput] = useState('')
  const [outputType, setOutputType] = useState('info')
  const [isExecuting, setIsExecuting] = useState(false)
  const [actionMode, setActionMode] = useState('')
  const [submissionId, setSubmissionId] = useState('')
  const [executionResult, setExecutionResult] = useState(null)

  useEffect(() => {
    let cancelled = false

    const fetchProblem = async () => {
      setLoadingProblem(true)
      setProblemError('')
      setProblem(null)

      try {
        const response = await api.get(`/problems/${encodeURIComponent(id)}`)
        const result = normalizeProblem(unwrap(response))

        if (!cancelled) {
          setProblem(result)
          setLanguage('Python')
          setCode(getStarterCode(result, 'Python'))
          setActiveTab('description')
          setOutput('')
          setOutputType('info')
          setSubmissionId('')
          setExecutionResult(null)
        }
      } catch (error) {
        if (!cancelled) {
          setProblemError(getErrorMessage(error))
        }
      } finally {
        if (!cancelled) {
          setLoadingProblem(false)
        }
      }
    }

    if (id) {
      fetchProblem()
    } else {
      setProblemError('Problem ID is missing from the URL.')
      setLoadingProblem(false)
    }

    return () => {
      cancelled = true
    }
  }, [id])

  useEffect(() => {
    if (!problem) return

    setCode(getStarterCode(problem, language))
    setOutput('')
    setOutputType('info')
    setSubmissionId('')
    setExecutionResult(null)
  }, [language, problem])

  const findBackendLanguage = async () => {
    const response = await api.get('/languages', {
      params: {
        page: 1,
        page_size: 100,
      },
    })

    const items = getItems(unwrap(response))
    const aliases = languageAliases[language] || [normalize(language)]

    const match = items.find((item) => {
      const values = [
        item.slug,
        item.name,
        item.file_extension,
      ].map(normalize)

      return aliases.some((alias) => values.includes(normalize(alias)))
    })

    if (!match?.id) {
      throw new Error(
        `${language} is not available or enabled in the backend. Check the Languages section in your admin panel.`,
      )
    }

    return match
  }

  const getSubmissionResult = (submission) => {
    if (!submission) return null

    return (
      submission.result ||
      submission.submission_result ||
      submission.judge_result ||
      null
    )
  }

  const formatSubmissionOutput = (submission, mode, pending = false) => {
    const result = getSubmissionResult(submission)

    const status = String(submission?.status || 'PROCESSING')
      .replaceAll('_', ' ')
      .toUpperCase()

    if (result) {
      const verdict = String(result.verdict || status)
        .replaceAll('_', ' ')
        .toUpperCase()

      const details = []

      if (
        result.passed_test_cases !== undefined &&
        result.total_test_cases !== undefined
      ) {
        details.push(
          `Passed test cases: ${result.passed_test_cases}/${result.total_test_cases}`,
        )
      }

      if (result.execution_time_ms != null) {
        details.push(`Execution time: ${result.execution_time_ms} ms`)
      }

      if (result.memory_used_kb != null) {
        details.push(`Memory used: ${result.memory_used_kb} KB`)
      }

      if (result.score != null) {
        details.push(`Score: ${result.score}`)
      }

      const extra = [
        result.compiler_output,
        result.error_message,
      ].filter(Boolean)

      const accepted = normalize(result.verdict) === 'accepted'

      return {
        message: [
          `${mode === 'run' ? 'Run' : 'Submission'} result: ${verdict}`,
          ...details,
          ...extra,
        ].join('\n'),
        type: accepted ? 'success' : 'error',
      }
    }

    if (
      terminalStatuses.includes(
        String(submission?.status || '').toLowerCase(),
      )
    ) {
      return {
        message: `${mode === 'run' ? 'Run' : 'Submission'} finished with status: ${status}. The backend did not return a detailed test result.`,
        type: 'info',
      }
    }

    if (pending) {
      return {
        message: `Your code has been received.\nCurrent status: ${status}\nSubmission ID: ${submission?.id || 'Unavailable'}\nThe judge is still processing it.`,
        type: 'info',
      }
    }

    return {
      message: `Submission status: ${status}`,
      type: 'info',
    }
  }

  const executeSubmission = async (mode) => {
    if (isExecuting || !problem) return

    if (!code.trim()) {
      setOutput('Please write your solution before continuing.')
      setOutputType('error')
      setActiveTab('testcases')
      return
    }

    setIsExecuting(true)
    setActionMode(mode)
    setActiveTab('testcases')
    setOutput('Preparing your code and checking the backend...')
    setOutputType('info')
    setSubmissionId('')
    setExecutionResult(null)

    try {
      const backendLanguage = await findBackendLanguage()

      const createResponse = await api.post('/submissions', {
        problem_id: problem.id,
        language_id: backendLanguage.id,
        source_code: code,
      })

      const createdSubmission = unwrap(createResponse)

      if (!createdSubmission?.id) {
        throw new Error('The backend did not return a submission ID.')
      }

      setSubmissionId(createdSubmission.id)

      setOutput(
        `Your ${mode === 'run' ? 'run request' : 'submission'} was created successfully.\nSubmission ID: ${createdSubmission.id}\nWaiting for the judge...`,
      )

      let latestSubmission = createdSubmission

      let finished = Boolean(getSubmissionResult(latestSubmission))
      let terminal = terminalStatuses.includes(
        String(latestSubmission.status || '').toLowerCase(),
      )

      for (let attempt = 0; attempt < 45 && !finished && !terminal; attempt += 1) {
        await sleep(2000)

        const detailResponse = await api.get(
          `/submissions/${createdSubmission.id}`,
        )

        latestSubmission = unwrap(detailResponse)

        setExecutionResult(latestSubmission)

        finished = Boolean(getSubmissionResult(latestSubmission))
        terminal = terminalStatuses.includes(
          String(latestSubmission.status || '').toLowerCase(),
        )

        const currentStatus = String(
          latestSubmission.status || 'PROCESSING',
        )
          .replaceAll('_', ' ')
          .toUpperCase()

        setOutput(
          `Submission ID: ${createdSubmission.id}\nJudge status: ${currentStatus}\nWaiting for the result...`,
        )
      }

      setExecutionResult(latestSubmission)

      const formatted = formatSubmissionOutput(
        latestSubmission,
        mode,
        !finished && !terminal,
      )

      setOutput(formatted.message)
      setOutputType(formatted.type)
    } catch (error) {
      setOutput(getErrorMessage(error))
      setOutputType('error')
    } finally {
      setIsExecuting(false)
      setActionMode('')
    }
  }


const handleReset = () => {
  if (isExecuting || !problem) return

  const starterCode = getStarterCode(problem, language)

  setCode('')
  requestAnimationFrame(() => {
    setCode(starterCode)
  })

  setOutput('')
  setOutputType('info')
  setSubmissionId('')
  setExecutionResult(null)
}


  const handleLanguageChange = (event) => {
    setLanguage(event.target.value)
  }

  const difficultyClass = String(problem?.difficulty || 'easy').toLowerCase()

  const extension = {
    Python: 'py',
    JavaScript: 'js',
    Java: 'java',
    'C++': 'cpp',
    C: 'c',
  }[language]

  if (loadingProblem) {
    return (
      <main className="ca-detail-page">
        <div className="ca-state-screen">
          <LoaderCircle size={35} className="ca-loading-icon" />
          <h2>Loading Problem</h2>
          <p>Fetching problem details from CodeArena...</p>
        </div>
        <style>{styles}</style>
      </main>
    )
  }

  if (problemError || !problem) {
    return (
      <main className="ca-detail-page">
        <div className="ca-detail-container">
          <header className="ca-detail-header">
            <Link to="/problems" className="ca-detail-back">
              <ArrowLeft size={19} />
              Back to Problems
            </Link>

            <Link to="/" className="ca-detail-logo">
              <span className="ca-detail-logo-icon">
                <Code2 size={21} />
              </span>
              <span>Code<span>Arena</span></span>
            </Link>
          </header>

          <div className="ca-state-screen ca-error-screen">
            <AlertCircle size={42} />
            <h1>Problem Not Found</h1>
            <p>{problemError || 'This problem could not be loaded.'}</p>
            <Link to="/problems" className="ca-primary-link">
              Return to Problems
            </Link>
          </div>
        </div>

        <style>{styles}</style>
      </main>
    )
  }

  return (
    <main className="ca-detail-page">
      <div className="ca-detail-container">
        <header className="ca-detail-header">
          <Link to="/problems" className="ca-detail-back">
            <ArrowLeft size={19} />
            <span>Back to Problems</span>
          </Link>

          <Link to="/" className="ca-detail-logo">
            <span className="ca-detail-logo-icon">
              <Code2 size={21} />
            </span>
            <span>Code<span>Arena</span></span>
          </Link>

          <div className="ca-detail-header-status">
            <span className="ca-detail-online-dot" />
            Practice Mode
          </div>
        </header>

        <motion.section
          className="ca-detail-workspace"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <section className="ca-description-panel">
            <div className="ca-detail-breadcrumb">
              <span>Problems</span>
              <span>/</span>
              <span>{problem.category}</span>
              <span>/</span>
              <span className="ca-breadcrumb-active">{problem.title}</span>
            </div>

            <div className="ca-problem-heading">
              <div className="ca-problem-number">CODEARENA PROBLEM</div>

              <h1>{problem.title}</h1>

              <div className="ca-problem-meta">
                <span className={`ca-detail-difficulty ${difficultyClass}`}>
                  {problem.difficulty}
                </span>
                <span>
                  <CheckCircle2 size={15} />
                  Practice Problem
                </span>
                <span>
                  <Clock3 size={15} />
                  {problem.timeLimit} ms
                </span>
              </div>

              <div className="ca-topic-tags">
                <span>{problem.topic}</span>
                <span>{problem.category}</span>
              </div>
            </div>

            <div className="ca-description-tabs">
              <button
                className={activeTab === 'description' ? 'active' : ''}
                onClick={() => setActiveTab('description')}
              >
                <BookOpen size={17} />
                Description
              </button>

              <button
                className={activeTab === 'testcases' ? 'active' : ''}
                onClick={() => setActiveTab('testcases')}
              >
                <Terminal size={17} />
                Test Cases
              </button>

              <button
                className={activeTab === 'hints' ? 'active' : ''}
                onClick={() => setActiveTab('hints')}
              >
                <Lightbulb size={17} />
                Hints
              </button>
            </div>

            {activeTab === 'description' && (
              <div className="ca-description-content">
                <h2>Problem Description</h2>

                {problem.description.length > 0 ? (
                  problem.description.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))
                ) : (
                  <p>{problem.statement || 'No problem statement provided.'}</p>
                )}

                {problem.inputFormat && (
                  <>
                    <h2>Input Format</h2>
                    <div className="ca-format-box">
                      {problem.inputFormat}
                    </div>
                  </>
                )}

                {problem.outputFormat && (
                  <>
                    <h2>Output Format</h2>
                    <div className="ca-format-box">
                      {problem.outputFormat}
                    </div>
                  </>
                )}

                <div className="ca-detail-info">
                  <div>
                    <span className="ca-info-icon">
                      <Clock3 size={18} />
                    </span>
                    <div>
                      <strong>Time Limit</strong>
                      <span>{problem.timeLimit} ms</span>
                    </div>
                  </div>

                  <div>
                    <span className="ca-info-icon">
                      <Database size={18} />
                    </span>
                    <div>
                      <strong>Memory Limit</strong>
                      <span>{problem.memoryLimit} MB</span>
                    </div>
                  </div>
                </div>

                {problem.examples.map((example, index) => (
                  <div key={index}>
                    <h2>Example {index + 1}</h2>

                    <div className="ca-example-box">
                      <div className="ca-example-label">INPUT</div>
                      <pre>{example.input || 'Not provided'}</pre>

                      <div className="ca-example-label">OUTPUT</div>
                      <pre>{example.output || 'Not provided'}</pre>

                      {example.explanation && (
                        <>
                          <div className="ca-example-label">
                            EXPLANATION
                          </div>
                          <p>{example.explanation}</p>
                        </>
                      )}
                    </div>
                  </div>
                ))}

                <h2>Constraints</h2>

                {problem.constraints.length > 0 ? (
                  <div className="ca-constraints">
                    {problem.constraints.map((constraint, index) => (
                      <p key={index}>• {constraint}</p>
                    ))}
                  </div>
                ) : (
                  <p>No constraints provided.</p>
                )}
              </div>
            )}

            {activeTab === 'testcases' && (
              <div className="ca-description-content">
                <h2>Test Cases</h2>
                <p>
                  Use the available examples to understand the expected
                  behaviour of your solution.
                </p>

                {problem.examples.length > 0 ? (
                  problem.examples.map((example, index) => (
                    <div className="ca-example-box" key={index}>
                      <div className="ca-example-label">
                        TEST CASE {index + 1}
                      </div>
                      <pre>Input: {example.input || 'Not provided'}</pre>
                      <pre>Expected: {example.output || 'Not provided'}</pre>
                      {example.explanation && <p>{example.explanation}</p>}
                    </div>
                  ))
                ) : (
                  <p>No public sample test cases are available.</p>
                )}

                {output && (
                  <div className={`ca-output-message ${outputType}`}>
                    {outputType === 'error' ? (
                      <AlertCircle size={18} />
                    ) : isExecuting ? (
                      <LoaderCircle size={18} className="ca-loading-icon" />
                    ) : (
                      <Terminal size={18} />
                    )}
                    <pre>{output}</pre>
                  </div>
                )}

                {submissionId && (
                  <div className="ca-submission-reference">
                    <span>SUBMISSION ID</span>
                    <code>{submissionId}</code>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'hints' && (
              <div className="ca-description-content">
                <h2>Hints</h2>

                {problem.hints.length > 0 ? (
                  problem.hints.map((hint, index) => (
                    <div className="ca-hint-card" key={index}>
                      <Lightbulb size={21} />
                      <div>
                        <strong>Hint {index + 1}</strong>
                        <p>{hint}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p>No hints have been added for this problem.</p>
                )}
              </div>
            )}
          </section>

          <section className="ca-editor-panel">
            <div className="ca-editor-topbar">
              <div className="ca-editor-title">
                <FileCode2 size={19} />
                <span>Code Editor</span>
              </div>

              <button
                className="ca-editor-reset"
                onClick={handleReset}
                disabled={isExecuting}
              >
                <RotateCcw size={16} />
                Reset
              </button>
            </div>

            <div className="ca-editor-toolbar">
              <div className="ca-language-select">
                <Code2 size={17} />

                <select
                  value={language}
                  onChange={handleLanguageChange}
                  disabled={isExecuting}
                >
                  <option>Python</option>
                  <option>JavaScript</option>
                  <option>Java</option>
                  <option>C++</option>
                  <option>C</option>
                </select>

                <ChevronDown size={15} />
              </div>

              <span className="ca-editor-file">
                solution.{extension}
              </span>
            </div>

            <div className="ca-code-area">
              <div className="ca-line-numbers">
                {Array.from(
                  { length: Math.max(code.split('\n').length, 12) },
                  (_, index) => (
                    <span key={index}>{index + 1}</span>
                  ),
                )}
              </div>

              <textarea
                spellCheck="false"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                aria-label="Code editor"
                placeholder="Write your solution here..."
                disabled={isExecuting}
              />
            </div>

            <div className="ca-editor-footer">
              <span>
                <span className={`ca-editor-dot ${isExecuting ? 'busy' : ''}`} />
                {isExecuting ? 'Processing...' : 'Ready to code'}
              </span>
              <span>{language}</span>
            </div>

            <div className="ca-editor-actions">
              <button
                className="ca-run-button"
                onClick={() => executeSubmission('run')}
                disabled={isExecuting}
              >
                {isExecuting && actionMode === 'run' ? (
                  <LoaderCircle size={17} className="ca-loading-icon" />
                ) : (
                  <Play size={17} fill="currentColor" />
                )}
                {isExecuting && actionMode === 'run' ? 'Running...' : 'Run Code'}
              </button>

              <button
                className="ca-submit-button"
                onClick={() => executeSubmission('submit')}
                disabled={isExecuting}
              >
                {isExecuting && actionMode === 'submit' ? (
                  <LoaderCircle size={17} className="ca-loading-icon" />
                ) : (
                  <Send size={17} />
                )}
                {isExecuting && actionMode === 'submit'
                  ? 'Submitting...'
                  : 'Submit Solution'}
              </button>
            </div>

            <div className="ca-editor-notice">
              <Terminal size={17} />
              <div>
                <strong>Execution Environment</strong>
                <p>
                  Requests are sent to the CodeArena backend judge.
                  Run Code currently creates a submission record because
                  a separate run-only endpoint is not available yet.
                </p>
              </div>
            </div>
          </section>
        </motion.section>

        <footer className="ca-detail-footer">
          <span>© 2026 CodeArena</span>
          <span>
            KEEP LEARNING. KEEP BUILDING. <b>KEEP WINNING.</b>
          </span>
        </footer>
      </div>

      <style>{styles}</style>
    </main>
  )
}

const styles = `
  .ca-detail-page {
    min-height: 100vh;
    background: #05090d;
    color: #eef2ed;
    padding: 0 4%;
    font-family: Inter, ui-sans-serif, system-ui, sans-serif;
  }

  .ca-detail-container {
    max-width: 1500px;
    margin: 0 auto;
  }

  .ca-detail-header {
    height: 78px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid rgba(255,255,255,.08);
    margin-bottom: 27px;
  }

  .ca-detail-back, .ca-detail-logo {
    display: flex;
    align-items: center;
    gap: 10px;
    text-decoration: none;
  }

  .ca-detail-back {
    color: #a6b1a9;
    font-size: 15px;
  }

  .ca-detail-back:hover { color: #b8f36b; }

  .ca-detail-logo {
    color: #f4f7f1;
    font-size: 21px;
    font-weight: 750;
  }

  .ca-detail-logo > span:last-child > span { color: #b8f36b; }

  .ca-detail-logo-icon {
    width: 36px;
    height: 36px;
    display: grid;
    place-items: center;
    color: #b8f36b;
    background: rgba(184,243,107,.09);
    border: 1px solid rgba(184,243,107,.22);
    border-radius: 10px;
  }

  .ca-detail-header-status {
    display: flex;
    align-items: center;
    gap: 9px;
    color: #9ca89f;
    font-size: 14px;
  }

  .ca-detail-online-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #b8f36b;
    box-shadow: 0 0 12px #b8f36b;
  }

  .ca-detail-workspace {
    display: grid;
    grid-template-columns: minmax(0,.92fr) minmax(0,1.08fr);
    gap: 20px;
    align-items: start;
  }

  .ca-description-panel, .ca-editor-panel {
    min-width: 0;
    background: linear-gradient(145deg,rgba(17,25,28,.96),rgba(9,15,19,.98));
    border: 1px solid rgba(255,255,255,.09);
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 20px 65px rgba(0,0,0,.2);
  }

  .ca-description-panel { padding: 27px; }

  .ca-detail-breadcrumb {
    display: flex;
    flex-wrap: wrap;
    gap: 9px;
    color: #738078;
    font-size: 14px;
    margin-bottom: 27px;
  }

  .ca-breadcrumb-active { color: #b8f36b; }

  .ca-problem-heading {
    padding-bottom: 23px;
    border-bottom: 1px solid rgba(255,255,255,.08);
  }

  .ca-problem-number {
    color: #b8f36b;
    font-size: 12px;
    font-weight: 750;
    letter-spacing: 1.7px;
    margin-bottom: 10px;
  }

  .ca-problem-heading h1 {
    font-size: clamp(30px,3vw,39px);
    font-weight: 800;
    letter-spacing: -1.5px;
    line-height: 1.2;
    margin: 0;
  }

  .ca-problem-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 16px;
    margin-top: 17px;
    font-size: 14px;
    color: #9ba79f;
  }

  .ca-problem-meta > span {
    display: flex;
    align-items: center;
    gap: 7px;
  }

  .ca-detail-difficulty {
    border-radius: 6px;
    padding: 6px 11px;
    font-weight: 650;
  }

  .ca-detail-difficulty.easy {
    color: #a9e88b;
    background: rgba(130,213,104,.1);
  }

  .ca-detail-difficulty.medium {
    color: #f2cc75;
    background: rgba(242,204,117,.1);
  }

  .ca-detail-difficulty.hard {
    color: #ff8989;
    background: rgba(255,105,105,.1);
  }

  .ca-topic-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 15px;
  }

  .ca-topic-tags span {
    color: #aab6aa;
    background: rgba(255,255,255,.045);
    border: 1px solid rgba(255,255,255,.08);
    border-radius: 20px;
    padding: 5px 11px;
    font-size: 13px;
  }

  .ca-description-tabs {
    display: flex;
    gap: 23px;
    border-bottom: 1px solid rgba(255,255,255,.08);
    margin-top: 23px;
    overflow-x: auto;
  }

  .ca-description-tabs button {
    display: flex;
    align-items: center;
    gap: 8px;
    white-space: nowrap;
    background: transparent;
    border: 0;
    border-bottom: 2px solid transparent;
    color: #85928a;
    padding: 12px 0;
    font-size: 15px;
    cursor: pointer;
  }

  .ca-description-tabs button.active {
    color: #b8f36b;
    border-bottom-color: #b8f36b;
  }

  .ca-description-content { padding-top: 25px; }

  .ca-description-content h2 {
    font-size: 20px;
    font-weight: 750;
    margin: 25px 0 13px;
    color: #edf2eb;
  }

  .ca-description-content h2:first-child { margin-top: 0; }

  .ca-description-content p {
    color: #a7b1a9;
    font-size: 15px;
    line-height: 1.9;
    margin: 0 0 15px;
    white-space: pre-wrap;
  }

  .ca-detail-info {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin: 25px 0;
  }

  .ca-detail-info > div {
    display: flex;
    align-items: center;
    gap: 11px;
    padding: 15px;
    border: 1px solid rgba(255,255,255,.08);
    background: rgba(255,255,255,.025);
    border-radius: 10px;
    min-width: 0;
  }

  .ca-info-icon { color: #b8f36b; }

  .ca-detail-info strong, .ca-detail-info div > div > span {
    display: block;
  }

  .ca-detail-info strong {
    font-size: 14px;
    color: #e5ebe2;
    margin-bottom: 5px;
  }

  .ca-detail-info div > div > span {
    font-size: 13px;
    color: #87948b;
  }

  .ca-example-box, .ca-format-box {
    padding: 18px;
    margin: 13px 0 20px;
    border-radius: 10px;
    border: 1px solid rgba(255,255,255,.08);
    background: rgba(0,0,0,.22);
    color: #d6e2d3;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    line-height: 1.8;
    font-size: 14px;
  }

  .ca-example-label {
    color: #b8f36b;
    font-size: 12px;
    font-weight: 750;
    letter-spacing: 1.2px;
    margin: 0 0 9px;
  }

  .ca-example-box pre {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    color: #d6e2d3;
    font-family: Consolas,monospace;
    font-size: 14px;
    line-height: 1.8;
    margin: 0 0 16px;
  }

  .ca-example-box pre:last-child { margin-bottom: 0; }

  .ca-constraints {
    padding: 17px;
    background: rgba(255,255,255,.025);
    border: 1px solid rgba(255,255,255,.07);
    border-radius: 10px;
  }

  .ca-constraints p {
    margin: 0;
    font-family: Consolas,monospace;
    font-size: 14px;
    line-height: 2;
  }

  .ca-hint-card {
    display: flex;
    align-items: flex-start;
    gap: 15px;
    padding: 19px;
    margin: 15px 0;
    border: 1px solid rgba(184,243,107,.15);
    background: rgba(184,243,107,.045);
    border-radius: 11px;
    color: #b8f36b;
  }

  .ca-hint-card strong {
    display: block;
    font-size: 16px;
    color: #e5eee0;
    margin-bottom: 8px;
  }

  .ca-hint-card p { font-size: 14px; margin: 0; }

  .ca-editor-panel { position: sticky; top: 20px; }

  .ca-editor-topbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 18px 20px;
    border-bottom: 1px solid rgba(255,255,255,.08);
  }

  .ca-editor-title {
    display: flex;
    align-items: center;
    gap: 10px;
    color: #e7eee5;
    font-size: 18px;
    font-weight: 700;
  }

  .ca-editor-title svg { color: #b8f36b; }

  .ca-editor-reset {
    display: flex;
    align-items: center;
    gap: 7px;
    background: transparent;
    border: 1px solid rgba(255,255,255,.1);
    color: #9da99f;
    border-radius: 7px;
    padding: 8px 11px;
    font-size: 14px;
    cursor: pointer;
  }

  .ca-editor-reset:hover {
    color: #b8f36b;
    border-color: rgba(184,243,107,.35);
  }

  .ca-editor-reset:disabled, .ca-editor-actions button:disabled {
    opacity: .55;
    cursor: not-allowed;
  }

  .ca-editor-toolbar {
    display: flex;
    align-items: center;
    gap: 15px;
    padding: 13px 18px;
    border-bottom: 1px solid rgba(255,255,255,.07);
    background: rgba(255,255,255,.018);
  }

  .ca-language-select {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #b8f36b;
    border: 1px solid rgba(255,255,255,.1);
    border-radius: 7px;
    padding: 8px 10px;
    background: rgba(0,0,0,.2);
  }

  .ca-language-select select {
    color: #e8eee6;
    background: transparent;
    border: 0;
    outline: 0;
    font-size: 15px;
    cursor: pointer;
  }

  .ca-language-select select option {
    background: #111a1c;
    color: #fff;
  }

  .ca-editor-file {
    color: #839087;
    font-family: Consolas,monospace;
    font-size: 14px;
  }

  .ca-code-area {
    display: flex;
    min-height: 430px;
    background: #080e12;
    overflow: hidden;
  }

  .ca-line-numbers {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    padding: 20px 13px;
    color: #526158;
    border-right: 1px solid rgba(255,255,255,.06);
    font-family: Consolas,monospace;
    font-size: 14px;
    line-height: 1.9;
    user-select: none;
  }

  .ca-line-numbers span { min-height: 26.6px; }

  .ca-code-area textarea {
    flex: 1;
    min-width: 0;
    resize: vertical;
    min-height: 430px;
    padding: 20px;
    background: transparent;
    border: 0;
    outline: 0;
    color: #d7e9d1;
    caret-color: #b8f36b;
    font-family: Consolas,'Courier New',monospace;
    font-size: 15px;
    line-height: 1.9;
    tab-size: 4;
    white-space: pre;
    overflow: auto;
  }

  .ca-code-area textarea:disabled { opacity: .7; }

  .ca-editor-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 18px;
    background: rgba(255,255,255,.02);
    border-top: 1px solid rgba(255,255,255,.07);
    color: #8b988e;
    font-size: 14px;
  }

  .ca-editor-footer > span:first-child {
    display: flex;
    align-items: center;
    gap: 9px;
  }

  .ca-editor-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #b8f36b;
  }

  .ca-editor-dot.busy {
    background: #f2cc75;
    box-shadow: 0 0 12px rgba(242,204,117,.5);
  }

  .ca-editor-actions {
    display: flex;
    gap: 12px;
    padding: 18px;
  }

  .ca-editor-actions button {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 9px;
    padding: 13px 12px;
    border-radius: 8px;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
    transition: .2s;
  }

  .ca-run-button {
    color: #b8f36b;
    background: rgba(184,243,107,.08);
    border: 1px solid rgba(184,243,107,.3);
  }

  .ca-run-button:hover:not(:disabled) {
    background: rgba(184,243,107,.16);
  }

  .ca-submit-button {
    color: #11180d;
    background: #b8f36b;
    border: 1px solid #b8f36b;
  }

  .ca-submit-button:hover:not(:disabled) {
    box-shadow: 0 0 25px rgba(184,243,107,.2);
    background: #c9ff7b;
  }

  .ca-editor-notice {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    margin: 0 18px 18px;
    padding: 15px;
    background: rgba(255,255,255,.025);
    border: 1px solid rgba(255,255,255,.07);
    border-radius: 9px;
    color: #9ca99f;
  }

  .ca-editor-notice > svg {
    flex-shrink: 0;
    color: #b8f36b;
  }

  .ca-editor-notice strong {
    color: #dce6d9;
    font-size: 15px;
  }

  .ca-editor-notice p {
    font-size: 14px;
    line-height: 1.7;
    margin: 6px 0 0;
  }

  .ca-output-message {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    padding: 15px;
    margin-top: 20px;
    border: 1px solid rgba(184,243,107,.2);
    background: rgba(184,243,107,.05);
    border-radius: 9px;
    color: #b8f36b;
    font-size: 14px;
    line-height: 1.7;
  }

  .ca-output-message.error {
    border-color: rgba(255,105,105,.25);
    background: rgba(255,105,105,.06);
    color: #ff9999;
  }

  .ca-output-message.success {
    border-color: rgba(130,213,104,.25);
    background: rgba(130,213,104,.07);
    color: #a9e88b;
  }

  .ca-output-message pre {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    font-family: Consolas,monospace;
    font-size: 13px;
    margin: 0;
    color: inherit;
  }

  .ca-submission-reference {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    margin-top: 12px;
    padding: 12px 14px;
    border: 1px solid rgba(255,255,255,.08);
    border-radius: 8px;
    background: rgba(255,255,255,.025);
  }

  .ca-submission-reference span {
    color: #839087;
    font-size: 11px;
    font-weight: 750;
    letter-spacing: 1px;
  }

  .ca-submission-reference code {
    color: #b8f36b;
    font-size: 12px;
    overflow-wrap: anywhere;
  }

  .ca-loading-icon { animation: ca-spin 1s linear infinite; }

  @keyframes ca-spin {
    to { transform: rotate(360deg); }
  }

  .ca-state-screen {
    min-height: 65vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: 12px;
    color: #b8f36b;
    padding: 40px 20px;
  }

  .ca-state-screen h1, .ca-state-screen h2 {
    color: #f1f5ee;
    margin: 5px 0;
  }

  .ca-state-screen p {
    color: #a7b1a9;
    max-width: 600px;
    line-height: 1.7;
  }

  .ca-error-screen { color: #ff9999; }

  .ca-primary-link {
    display: inline-block;
    margin-top: 12px;
    color: #11180d;
    background: #b8f36b;
    padding: 13px 22px;
    border-radius: 8px;
    text-decoration: none;
    font-weight: 700;
  }

  .ca-detail-footer {
    display: flex;
    justify-content: space-between;
    gap: 15px;
    padding: 25px 0;
    margin-top: 15px;
    color: #748078;
    font-size: 13px;
  }

  .ca-detail-footer b { color: #b8f36b; }

  @media (max-width: 1050px) {
    .ca-detail-workspace { grid-template-columns: 1fr; }
    .ca-editor-panel { position: relative; top: 0; }
    .ca-code-area, .ca-code-area textarea { min-height: 350px; }
  }

  @media (max-width: 600px) {
    .ca-detail-page { padding: 0 3%; }
    .ca-detail-header { height: 68px; margin-bottom: 17px; }
    .ca-detail-back { font-size: 12px; gap: 5px; }
    .ca-detail-logo { font-size: 17px; }
    .ca-detail-logo-icon { width: 30px; height: 30px; }
    .ca-detail-header-status { font-size: 11px; }
    .ca-description-panel { padding: 19px 15px; }
    .ca-problem-heading h1 { font-size: 29px; }
    .ca-description-tabs { gap: 17px; }
    .ca-description-tabs button { font-size: 13px; }
    .ca-description-content h2 { font-size: 18px; }
    .ca-description-content p { font-size: 14px; }
    .ca-detail-info { grid-template-columns: 1fr; }
    .ca-example-box pre { font-size: 12px; }
    .ca-editor-topbar { padding: 15px; }
    .ca-code-area, .ca-code-area textarea { min-height: 330px; }
    .ca-code-area textarea { font-size: 13px; padding: 15px 10px; }
    .ca-line-numbers { padding: 15px 9px; font-size: 12px; }
    .ca-editor-actions { flex-direction: column; }
    .ca-detail-footer { flex-direction: column; font-size: 11px; }
  }
`
