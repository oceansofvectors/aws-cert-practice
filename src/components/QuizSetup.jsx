import React, { useState } from 'react'
import { Settings, Key, Loader, AlertCircle, CheckCircle, GraduationCap } from 'lucide-react'
import { getAllDomains, getAllExams, getExam, DEFAULT_EXAM_ID } from '../constants/exams'
import openaiService from '../services/openaiService'

const QuizSetup = ({ onStartQuiz, initialExamId = DEFAULT_EXAM_ID, onExamChange }) => {
  const envApiKey = import.meta.env.VITE_OPENAI_API_KEY || ''
  const [apiKey, setApiKey] = useState(envApiKey)
  const [examId, setExamId] = useState(initialExamId)
  const [selectedDomains, setSelectedDomains] = useState(() => getAllDomains(initialExamId).map(d => d.number))
  const [questionCount, setQuestionCount] = useState(100)
  const [difficulty, setDifficulty] = useState('intermediate')
  const [isGenerating, setIsGenerating] = useState(false)
  const [progress, setProgress] = useState(null)
  const [error, setError] = useState('')

  const exams = getAllExams()
  const domains = getAllDomains(examId)

  const handleExamChange = (newExamId) => {
    setExamId(newExamId)
    setSelectedDomains(getAllDomains(newExamId).map(d => d.number))
    onExamChange?.(newExamId)
  }

  const handleDomainToggle = (domainNumber) => {
    setSelectedDomains(prev => 
      prev.includes(domainNumber) 
        ? prev.filter(d => d !== domainNumber)
        : [...prev, domainNumber].sort()
    )
  }

  const handleGenerateQuestions = async () => {
    setError('')
    
    if (!apiKey.trim()) {
      setError('Please enter your OpenAI API key')
      return
    }

    if (selectedDomains.length === 0) {
      setError('Please select at least one domain')
      return
    }

    try {
      setIsGenerating(true)
      
      // Initialize OpenAI service
      openaiService.initialize(apiKey)
      
      // Generate questions
      const questions = await openaiService.generateQuestions(
        examId,
        selectedDomains, 
        questionCount, 
        difficulty,
        (done, total) => setProgress({ done, total })
      )

      const config = {
        examId,
        domains: selectedDomains,
        questionCount,
        difficulty
      }

      onStartQuiz(config, questions)
    } catch (err) {
      console.error('Error generating questions:', err)
      setError(err.message || 'Failed to generate questions. Please check your API key and try again.')
    } finally {
      setIsGenerating(false)
      setProgress(null)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="card mb-8">
        <div className="flex items-center gap-3 mb-6">
          <Settings className="w-6 h-6 text-aws-orange" />
          <h2 className="text-2xl font-bold text-aws-blue">Quiz Configuration</h2>
        </div>

        {/* Exam Selection */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <GraduationCap className="w-5 h-5 text-aws-orange" />
            <label htmlFor="exam-select" className="block text-sm font-medium text-gray-700">
              Certification Exam
            </label>
          </div>
          <select
            id="exam-select"
            value={examId}
            onChange={(e) => handleExamChange(e.target.value)}
            disabled={isGenerating}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-aws-orange focus:border-transparent"
          >
            {exams.map((exam) => (
              <option key={exam.id} value={exam.id}>
                {exam.name} ({exam.id})
              </option>
            ))}
          </select>
        </div>

        {/* API Key Input */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <Key className="w-5 h-5 text-aws-orange" />
            <label className="block text-sm font-medium text-gray-700">
              OpenAI API Key
            </label>
          </div>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-aws-orange focus:border-transparent"
          />
          <p className="text-sm text-gray-500 mt-1">
            {envApiKey
              ? 'Loaded from VITE_OPENAI_API_KEY in your .env.local file.'
              : 'Your API key is only used locally and is never stored or transmitted to our servers.'}
          </p>
        </div>

        {/* Domain Selection */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Select Domains</h3>
          <div className="grid md:grid-cols-2 gap-4">
            {domains.map((domain) => (
              <div
                key={domain.number}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  selectedDomains.includes(domain.number)
                    ? 'border-aws-orange bg-orange-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => handleDomainToggle(domain.number)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-medium bg-aws-blue text-white px-2 py-1 rounded">
                        Domain {domain.number}
                      </span>
                      <span className="text-sm text-gray-500">({domain.weight}%)</span>
                    </div>
                    <h4 className="font-semibold text-gray-800 mb-2">{domain.name}</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {domain.subdomains.map((subdomain, index) => (
                        <li key={index} className="flex items-start gap-1">
                          <span className="text-gray-400 mt-1">•</span>
                          <span>{subdomain}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="ml-3">
                    {selectedDomains.includes(domain.number) && (
                      <CheckCircle className="w-6 h-6 text-aws-orange" />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quiz Settings */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Number of Questions
            </label>
            <select
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-aws-orange focus:border-transparent"
            >
              <option value={25}>25 Questions</option>
              <option value={50}>50 Questions</option>
              <option value={100}>100 Questions</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Difficulty Level
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-aws-orange focus:border-transparent"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-800">
            <AlertCircle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        )}

        {/* Generate Button */}
        <div className="text-center">
          <button
            onClick={handleGenerateQuestions}
            disabled={isGenerating || !apiKey.trim() || selectedDomains.length === 0}
            className="btn-primary px-8 py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 mx-auto"
          >
            {isGenerating ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                Generating Questions...
              </>
            ) : (
              <>
                <Settings className="w-5 h-5" />
                Generate Practice Test
              </>
            )}
          </button>
          
          {isGenerating && (() => {
            const done = progress?.done ?? 0
            const total = progress?.total ?? questionCount
            const percent = total > 0 ? Math.round((done / total) * 100) : 0
            return (
              <div className="max-w-md mx-auto mt-4 text-left">
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>Generated {done} of {total} questions</span>
                  <span className="font-medium text-aws-blue">{percent}%</span>
                </div>
                <div
                  className="h-3 w-full bg-gray-200 rounded-full overflow-hidden"
                  role="progressbar"
                  aria-label="Question generation progress"
                  aria-valuemin={0}
                  aria-valuemax={total}
                  aria-valuenow={done}
                >
                  {done === 0 ? (
                    // Nothing back yet: questions arrive in batches, so pulse until the first lands
                    <div className="h-full w-1/4 bg-aws-orange/60 rounded-full animate-pulse" />
                  ) : (
                    <div
                      className="h-full bg-aws-orange rounded-full transition-all duration-500 ease-out"
                      style={{ width: `${percent}%` }}
                    />
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Questions are generated in parallel batches, so the bar moves in steps.
                </p>
              </div>
            )
          })()}
        </div>
      </div>
      
      {/* Info Panel */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-800 mb-3">About This Practice Test</h3>
        <div className="grid md:grid-cols-2 gap-4 text-sm text-blue-700">
          <div>
            <h4 className="font-semibold mb-2">What You'll Get:</h4>
            <ul className="space-y-1">
              <li>• AI-generated questions based on official exam domains</li>
              <li>• Realistic scenarios and AWS service combinations</li>
              <li>• Detailed explanations for each answer</li>
              <li>• Performance analysis by domain and subdomain</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Study Recommendations:</h4>
            <ul className="space-y-1">
              <li>• Identify weak areas for focused study</li>
              <li>• Domain-specific performance breakdown</li>
              <li>• Suggested topics for additional review</li>
              <li>• Progress tracking across practice sessions</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default QuizSetup 