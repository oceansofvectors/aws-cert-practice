import React from 'react'
import { CheckCircle, Circle, Play, Trophy } from 'lucide-react'

const Header = ({ currentView }) => {
  const steps = [
    { id: 'setup', name: 'Setup', icon: Circle },
    { id: 'quiz', name: 'Quiz', icon: Play },
    { id: 'results', name: 'Results', icon: Trophy }
  ]

  const getStepStatus = (stepId) => {
    const stepOrder = ['setup', 'quiz', 'results']
    const currentIndex = stepOrder.indexOf(currentView)
    const stepIndex = stepOrder.indexOf(stepId)
    
    if (stepIndex < currentIndex) return 'completed'
    if (stepIndex === currentIndex) return 'current'
    return 'upcoming'
  }

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-center">
          <nav className="flex items-center space-x-8">
            {steps.map((step, index) => {
              const status = getStepStatus(step.id)
              const Icon = status === 'completed' ? CheckCircle : step.icon
              
              return (
                <div key={step.id} className="flex items-center">
                  <div className={`flex items-center space-x-2 ${
                    status === 'current' 
                      ? 'text-aws-orange font-semibold' 
                      : status === 'completed'
                      ? 'text-green-600'
                      : 'text-gray-400'
                  }`}>
                    <Icon className="w-5 h-5" />
                    <span className="text-sm">{step.name}</span>
                  </div>
                  
                  {index < steps.length - 1 && (
                    <div className={`ml-8 w-8 h-0.5 ${
                      status === 'completed' ? 'bg-green-600' : 'bg-gray-300'
                    }`} />
                  )}
                </div>
              )
            })}
          </nav>
        </div>
      </div>
    </header>
  )
}

export default Header 