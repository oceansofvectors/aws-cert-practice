import React, { useState } from 'react'
import { Trophy, Target, Clock, BookOpen, ChevronDown, ChevronRight, RotateCcw, CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import { getDomainByNumber, getAllDomains } from '../constants/exams'

const Results = ({ questions, answers, results, config, onRestart }) => {
  const [expandedDomain, setExpandedDomain] = useState(null)
  const [showAllQuestions, setShowAllQuestions] = useState(false)
  const [selectedFilter, setSelectedFilter] = useState('all') // all, correct, incorrect, unanswered

  const { score, correct, total, domainStats, subdomainStats, timeUsed } = results

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 70) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreBgColor = (score) => {
    if (score >= 80) return 'bg-green-100 border-green-200'
    if (score >= 70) return 'bg-yellow-100 border-yellow-200'
    return 'bg-red-100 border-red-200'
  }

  const getDomainPerformance = (domainNumber) => {
    const stats = domainStats[domainNumber]
    if (!stats) return { percentage: 0, status: 'needs-work' }
    
    const percentage = (stats.correct / stats.total) * 100
    let status = 'needs-work'
    if (percentage >= 80) status = 'strong'
    else if (percentage >= 70) status = 'average'
    
    return { percentage, status, ...stats }
  }

  const getSubdomainPerformance = (subdomain) => {
    const stats = subdomainStats[subdomain]
    if (!stats) return { percentage: 0, status: 'needs-work' }
    
    const percentage = (stats.correct / stats.total) * 100
    let status = 'needs-work'
    if (percentage >= 80) status = 'strong'
    else if (percentage >= 70) status = 'average'
    
    return { percentage, status, ...stats }
  }

  const getWeakAreas = () => {
    const weakDomains = []
    const weakSubdomains = []

    Object.entries(domainStats).forEach(([domainNumber, stats]) => {
      const percentage = (stats.correct / stats.total) * 100
      if (percentage < 70) {
        weakDomains.push({
          domain: parseInt(domainNumber),
          percentage,
          ...stats
        })
      }
    })

    Object.entries(subdomainStats).forEach(([subdomain, stats]) => {
      const percentage = (stats.correct / stats.total) * 100
      if (percentage < 70) {
        weakSubdomains.push({
          subdomain,
          percentage,
          ...stats
        })
      }
    })

    return { weakDomains, weakSubdomains }
  }

  const getFilteredQuestions = () => {
    return questions.filter(question => {
      const userAnswer = answers[question.id]
      const isCorrect = userAnswer === question.correctAnswer
      const isAnswered = userAnswer !== undefined

      switch (selectedFilter) {
        case 'correct':
          return isAnswered && isCorrect
        case 'incorrect':
          return isAnswered && !isCorrect
        case 'unanswered':
          return !isAnswered
        default:
          return true
      }
    })
  }

  const { weakDomains, weakSubdomains } = getWeakAreas()
  const filteredQuestions = getFilteredQuestions()

  return (
    <div className="max-w-6xl mx-auto">
      {/* Overall Score Card */}
      <div className={`card mb-8 border-2 ${getScoreBgColor(score)}`}>
        <div className="text-center">
          <div className="flex justify-center items-center gap-4 mb-4">
            <Trophy className={`w-12 h-12 ${getScoreColor(score)}`} />
            <div>
              <h2 className="text-3xl font-bold text-gray-800">
                {score.toFixed(1)}%
              </h2>
              <p className="text-lg text-gray-600">
                {correct} out of {total} correct
              </p>
            </div>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 text-center">
            <div className="flex items-center justify-center gap-2">
              <Target className="w-5 h-5 text-aws-orange" />
              <div>
                <div className="text-2xl font-bold text-gray-800">{correct}</div>
                <div className="text-sm text-gray-600">Correct</div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-2">
              <XCircle className="w-5 h-5 text-red-500" />
              <div>
                <div className="text-2xl font-bold text-gray-800">{total - correct}</div>
                <div className="text-sm text-gray-600">Incorrect</div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-2">
              <Clock className="w-5 h-5 text-aws-blue" />
              <div>
                <div className="text-2xl font-bold text-gray-800">{formatTime(timeUsed)}</div>
                <div className="text-sm text-gray-600">Time Used</div>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <button
              onClick={onRestart}
              className="btn-primary px-8 py-3 text-lg flex items-center gap-2 mx-auto"
            >
              <RotateCcw className="w-5 h-5" />
              Take Another Test
            </button>
          </div>
        </div>
      </div>

      {/* Domain Performance */}
      <div className="card mb-8">
        <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <Target className="w-6 h-6 text-aws-orange" />
          Domain Performance
        </h3>
        
        <div className="space-y-4">
          {getAllDomains(config?.examId).map(domain => {
            const performance = getDomainPerformance(domain.number)
            const isExpanded = expandedDomain === domain.number
            
            return (
              <div key={domain.number} className="border border-gray-200 rounded-lg">
                <button
                  onClick={() => setExpandedDomain(isExpanded ? null : domain.number)}
                  className="w-full p-4 text-left hover:bg-gray-50 flex items-center justify-between"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <span className="bg-aws-blue text-white px-3 py-1 rounded text-sm font-medium">
                      Domain {domain.number}
                    </span>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-800">{domain.name}</h4>
                      <div className="flex items-center gap-4 mt-1">
                        <span className={`text-sm font-medium ${getScoreColor(performance.percentage)}`}>
                          {performance.percentage.toFixed(1)}% ({performance.correct}/{performance.total})
                        </span>
                        <div className="flex-1 bg-gray-200 rounded-full h-2 max-w-xs">
                          <div 
                            className={`h-2 rounded-full ${
                              performance.status === 'strong' ? 'bg-green-500' :
                              performance.status === 'average' ? 'bg-yellow-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${performance.percentage}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                </button>
                
                {isExpanded && (
                  <div className="px-4 pb-4 border-t border-gray-100">
                    <h5 className="font-medium text-gray-700 mb-3">Subdomain Breakdown:</h5>
                    <div className="space-y-2">
                      {domain.subdomains.map((subdomain, index) => {
                        const subPerformance = getSubdomainPerformance(subdomain)
                        return (
                          <div key={index} className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">{subdomain}</span>
                            <div className="flex items-center gap-2">
                              <span className={`font-medium ${getScoreColor(subPerformance.percentage)}`}>
                                {subPerformance.percentage.toFixed(0)}%
                              </span>
                              <span className="text-gray-500">
                                ({subPerformance.correct}/{subPerformance.total})
                              </span>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Study Recommendations */}
      {(weakDomains.length > 0 || weakSubdomains.length > 0) && (
        <div className="card mb-8 border-l-4 border-amber-500">
          <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-amber-500" />
            Recommended Study Areas
          </h3>
          
          {weakDomains.length > 0 && (
            <div className="mb-6">
              <h4 className="font-semibold text-gray-700 mb-3">Focus on these domains:</h4>
              <div className="space-y-2">
                {weakDomains.map(({ domain, percentage, correct, total }) => (
                  <div key={domain} className="flex items-center justify-between p-3 bg-amber-50 rounded-lg">
                    <div>
                      <span className="font-medium text-gray-800">
                        Domain {domain}: {getDomainByNumber(config?.examId, domain)?.name}
                      </span>
                      <div className="text-sm text-gray-600 mt-1">
                        Current score: {percentage.toFixed(1)}% ({correct}/{total})
                      </div>
                    </div>
                    <AlertCircle className="w-5 h-5 text-amber-500" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {weakSubdomains.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-700 mb-3">Specific topics to review:</h4>
              <div className="grid md:grid-cols-2 gap-3">
                {weakSubdomains.slice(0, 6).map(({ subdomain, percentage, correct, total }, index) => (
                  <div key={index} className="p-3 bg-red-50 rounded-lg">
                    <div className="font-medium text-gray-800 text-sm">{subdomain}</div>
                    <div className="text-xs text-gray-600 mt-1">
                      {percentage.toFixed(1)}% ({correct}/{total})
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Question Review */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-aws-blue" />
            Question Review
          </h3>
          
          <div className="flex items-center gap-2">
            <select
              value={selectedFilter}
              onChange={(e) => setSelectedFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option value="all">All Questions ({questions.length})</option>
              <option value="correct">Correct ({questions.filter(q => answers[q.id] === q.correctAnswer).length})</option>
              <option value="incorrect">Incorrect ({questions.filter(q => answers[q.id] && answers[q.id] !== q.correctAnswer).length})</option>
              <option value="unanswered">Unanswered ({questions.filter(q => !answers[q.id]).length})</option>
            </select>
            
            <button
              onClick={() => setShowAllQuestions(!showAllQuestions)}
              className="btn-secondary text-sm"
            >
              {showAllQuestions ? 'Hide Details' : 'Show Details'}
            </button>
          </div>
        </div>

        {showAllQuestions && (
          <div className="space-y-6">
            {filteredQuestions.map((question, index) => {
              const userAnswer = answers[question.id]
              const isCorrect = userAnswer === question.correctAnswer
              const isAnswered = userAnswer !== undefined

              return (
                <div key={question.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="bg-aws-blue text-white px-2 py-1 rounded text-xs font-medium">
                        Domain {question.domain}
                      </span>
                      {isAnswered ? (
                        isCorrect ? (
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-500" />
                        )
                      ) : (
                        <AlertCircle className="w-5 h-5 text-gray-400" />
                      )}
                    </div>
                    <span className="text-xs text-gray-500">
                      Question {index + 1}
                    </span>
                  </div>

                  <h4 className="font-medium text-gray-800 mb-3">{question.question}</h4>

                  <div className="grid md:grid-cols-2 gap-3 mb-4">
                    {Object.entries(question.choices).map(([choice, text]) => (
                      <div
                        key={choice}
                        className={`p-3 rounded-lg border text-sm ${
                          choice === question.correctAnswer
                            ? 'bg-green-50 border-green-200 text-green-800'
                            : choice === userAnswer && choice !== question.correctAnswer
                            ? 'bg-red-50 border-red-200 text-red-800'
                            : 'bg-gray-50 border-gray-200'
                        }`}
                      >
                        <span className="font-medium">{choice}.</span> {text}
                        {choice === question.correctAnswer && (
                          <span className="ml-2 text-green-600 font-medium">✓ Correct</span>
                        )}
                        {choice === userAnswer && choice !== question.correctAnswer && (
                          <span className="ml-2 text-red-600 font-medium">✗ Your answer</span>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <h5 className="font-medium text-blue-800 mb-1">Explanation:</h5>
                    <p className="text-blue-700 text-sm">{question.explanation}</p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default Results
