import React, { useState, useEffect } from 'react'
import { Clock, ChevronLeft, ChevronRight, Flag, AlertTriangle } from 'lucide-react'
import { getDomainByNumber, getExam } from '../constants/exams'

const Quiz = ({ questions, config, onComplete }) => {
  const totalTime = config.questionCount * getExam(config.examId).secondsPerQuestion
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [timeRemaining, setTimeRemaining] = useState(totalTime)
  const [showConfirmFinish, setShowConfirmFinish] = useState(false)
  const [flaggedQuestions, setFlaggedQuestions] = useState(new Set())

  const currentQuestion = questions[currentQuestionIndex]
  const isLastQuestion = currentQuestionIndex === questions.length - 1
  const answeredCount = Object.keys(answers).length
  const progressPercent = ((currentQuestionIndex + 1) / questions.length) * 100

  // Timer effect
  useEffect(() => {
    if (timeRemaining <= 0) {
      handleFinishQuiz()
      return
    }

    const timer = setInterval(() => {
      setTimeRemaining(prev => prev - 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [timeRemaining]) // eslint-disable-line react-hooks/exhaustive-deps

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleAnswerSelect = (choice) => {
    setAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: choice
    }))
  }

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1)
    }
  }

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1)
    }
  }

  const handleQuestionJump = (index) => {
    setCurrentQuestionIndex(index)
  }

  const toggleFlag = () => {
    setFlaggedQuestions(prev => {
      const newSet = new Set(prev)
      if (newSet.has(currentQuestion.id)) {
        newSet.delete(currentQuestion.id)
      } else {
        newSet.add(currentQuestion.id)
      }
      return newSet
    })
  }

  const calculateResults = () => {
    let correct = 0
    const domainStats = {}
    const subdomainStats = {}

    questions.forEach(question => {
      const userAnswer = answers[question.id]
      const isCorrect = userAnswer === question.correctAnswer
      
      if (isCorrect) correct++

      // Track domain performance
      if (!domainStats[question.domain]) {
        domainStats[question.domain] = { correct: 0, total: 0 }
      }
      domainStats[question.domain].total++
      if (isCorrect) domainStats[question.domain].correct++

      // Track subdomain performance
      if (!subdomainStats[question.subdomain]) {
        subdomainStats[question.subdomain] = { correct: 0, total: 0 }
      }
      subdomainStats[question.subdomain].total++
      if (isCorrect) subdomainStats[question.subdomain].correct++
    })

    return {
      score: (correct / questions.length) * 100,
      correct,
      total: questions.length,
      domainStats,
      subdomainStats,
      timeUsed: totalTime - timeRemaining
    }
  }

  const handleFinishQuiz = () => {
    const results = calculateResults()
    onComplete(answers, results)
  }

  if (!currentQuestion) {
    return <div>Loading...</div>
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header with Timer and Progress */}
      <div className="card mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-aws-orange" />
              <span className={`font-mono text-lg font-semibold ${
                timeRemaining < 600 ? 'text-red-600' : 'text-aws-blue'
              }`}>
                {formatTime(timeRemaining)}
              </span>
            </div>
            <div className="text-sm text-gray-600">
              Question {currentQuestionIndex + 1} of {questions.length}
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600">
              Answered: {answeredCount}/{questions.length}
            </span>
            <button
              onClick={() => setShowConfirmFinish(true)}
              className="btn-secondary text-sm"
            >
              Finish Quiz
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-aws-orange h-2 rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Question Navigation Sidebar */}
        <div className="lg:col-span-1">
          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-4">Questions</h3>
            <div className="grid grid-cols-5 lg:grid-cols-4 gap-2">
              {questions.map((_, index) => {
                const questionId = questions[index].id
                const isAnswered = answers[questionId]
                const isFlagged = flaggedQuestions.has(questionId)
                const isCurrent = index === currentQuestionIndex
                
                return (
                  <button
                    key={index}
                    onClick={() => handleQuestionJump(index)}
                    className={`w-10 h-10 text-sm font-medium rounded-lg border-2 transition-all relative ${
                      isCurrent
                        ? 'border-aws-orange bg-aws-orange text-white'
                        : isAnswered
                        ? 'border-green-500 bg-green-100 text-green-800'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    {index + 1}
                    {isFlagged && (
                      <Flag className="w-3 h-3 absolute -top-1 -right-1 text-red-500 fill-current" />
                    )}
                  </button>
                )
              })}
            </div>
            
            <div className="mt-4 text-sm text-gray-600">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-4 h-4 bg-aws-orange rounded"></div>
                <span>Current</span>
              </div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-4 h-4 bg-green-100 border-2 border-green-500 rounded"></div>
                <span>Answered</span>
              </div>
              <div className="flex items-center gap-2">
                <Flag className="w-4 h-4 text-red-500" />
                <span>Flagged</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Question Area */}
        <div className="lg:col-span-3">
          <div className="card">
            {/* Question Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <span className="bg-aws-blue text-white px-3 py-1 rounded-lg text-sm font-medium">
                  Domain {currentQuestion.domain}
                </span>
                <span className="text-sm text-gray-600">
                  {getDomainByNumber(config.examId, currentQuestion.domain)?.name}
                </span>
              </div>
              
              <button
                onClick={toggleFlag}
                className={`p-2 rounded-lg transition-colors ${
                  flaggedQuestions.has(currentQuestion.id)
                    ? 'bg-red-100 text-red-600'
                    : 'hover:bg-gray-100 text-gray-400'
                }`}
                title="Flag for review"
              >
                <Flag className="w-5 h-5" />
              </button>
            </div>

            {/* Question Text */}
            <div className="mb-6">
              <h2 className="text-lg font-medium text-gray-800 leading-relaxed">
                {currentQuestion.question}
              </h2>
            </div>

            {/* Answer Choices */}
            <div className="space-y-3 mb-8">
              {Object.entries(currentQuestion.choices).map(([choice, text]) => (
                <label
                  key={choice}
                  className={`block p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    answers[currentQuestion.id] === choice
                      ? 'border-aws-orange bg-orange-50'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name={`question-${currentQuestion.id}`}
                      value={choice}
                      checked={answers[currentQuestion.id] === choice}
                      onChange={() => handleAnswerSelect(choice)}
                      className="mt-1 w-4 h-4 text-aws-orange border-gray-300 focus:ring-aws-orange"
                    />
                    <div className="flex-1">
                      <span className="font-medium text-gray-800 mr-2">{choice}.</span>
                      <span className="text-gray-700">{text}</span>
                    </div>
                  </div>
                </label>
              ))}
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between">
              <button
                onClick={handlePreviousQuestion}
                disabled={currentQuestionIndex === 0}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>

              <span className="text-sm text-gray-600">
                {currentQuestion.subdomain}
              </span>

              <button
                onClick={handleNextQuestion}
                disabled={isLastQuestion}
                className="flex items-center gap-2 px-4 py-2 bg-aws-orange text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Finish Quiz Confirmation Modal */}
      {showConfirmFinish && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-amber-500" />
              <h3 className="text-lg font-semibold">Finish Quiz?</h3>
            </div>
            
            <p className="text-gray-600 mb-6">
              You have answered {answeredCount} out of {questions.length} questions. 
              {answeredCount < questions.length && (
                <span className="block mt-2 text-amber-600 font-medium">
                  {questions.length - answeredCount} questions remain unanswered.
                </span>
              )}
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirmFinish(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Continue Quiz
              </button>
              <button
                onClick={handleFinishQuiz}
                className="flex-1 btn-primary"
              >
                Finish Quiz
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Quiz
