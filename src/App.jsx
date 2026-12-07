import React, { useState } from 'react'
import { BookOpen, Brain, Target } from 'lucide-react'
import QuizSetup from './components/QuizSetup'
import Quiz from './components/Quiz'
import Results from './components/Results'
import Header from './components/Header'
import { getExam, DEFAULT_EXAM_ID } from './constants/exams'

const VIEWS = {
  SETUP: 'setup',
  QUIZ: 'quiz', 
  RESULTS: 'results'
}

function App() {
  const [currentView, setCurrentView] = useState(VIEWS.SETUP)
  const [quizConfig, setQuizConfig] = useState(null)
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState({})
  const [quizResults, setQuizResults] = useState(null)
  const [examId, setExamId] = useState(DEFAULT_EXAM_ID)
  const exam = getExam(examId)

  const handleStartQuiz = (config, generatedQuestions) => {
    setQuizConfig(config)
    setQuestions(generatedQuestions)
    setAnswers({})
    setCurrentView(VIEWS.QUIZ)
  }

  const handleQuizComplete = (userAnswers, results) => {
    setAnswers(userAnswers)
    setQuizResults(results)
    setCurrentView(VIEWS.RESULTS)
  }

  const handleRestart = () => {
    setCurrentView(VIEWS.SETUP)
    setQuizConfig(null)
    setQuestions([])
    setAnswers({})
    setQuizResults(null)
  }

  const renderCurrentView = () => {
    switch (currentView) {
      case VIEWS.SETUP:
        return <QuizSetup onStartQuiz={handleStartQuiz} initialExamId={examId} onExamChange={setExamId} />
      case VIEWS.QUIZ:
        return (
          <Quiz 
            questions={questions}
            config={quizConfig}
            onComplete={handleQuizComplete}
          />
        )
      case VIEWS.RESULTS:
        return (
          <Results
            questions={questions}
            answers={answers}
            results={quizResults}
            config={quizConfig}
            onRestart={handleRestart}
          />
        )
      default:
        return <QuizSetup onStartQuiz={handleStartQuiz} initialExamId={examId} onExamChange={setExamId} />
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header currentView={currentView} />
      
      <main className="container mx-auto px-4 py-8">
        {currentView === VIEWS.SETUP && (
          <div className="text-center mb-8">
            <div className="flex justify-center items-center gap-4 mb-6">
              <div className="bg-aws-orange p-3 rounded-full">
                <Brain className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-4xl font-bold text-aws-blue">
                AWS {exam.shortName} Practice Test
              </h1>
              <div className="bg-aws-blue p-3 rounded-full">
                <Target className="w-8 h-8 text-white" />
              </div>
            </div>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              AI-powered practice tests for the {exam.name} ({exam.id}) certification.
              Get personalized questions covering all {Object.keys(exam.domains).length} domains with detailed analysis of your performance.
            </p>
          </div>
        )}
        
        {renderCurrentView()}
      </main>
      
      <footer className="bg-aws-blue text-white py-6 mt-12">
        <div className="container mx-auto px-4 text-center">
          <div className="flex justify-center items-center gap-2 mb-2">
            <BookOpen className="w-5 h-5" />
            <span className="font-semibold">AWS Certification Practice Test Generator</span>
          </div>
          <p className="text-gray-300 text-sm">
            Powered by OpenAI | {exam.name} ({exam.id})
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App 