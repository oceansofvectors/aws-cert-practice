import OpenAI from 'openai'
import { getExam } from '../constants/exams'

const MODEL = import.meta.env.VITE_OPENAI_MODEL || 'gpt-6-luna'

class OpenAIService {
  constructor() {
    this.client = null
    this.isInitialized = false
  }

  initialize(apiKey) {
    if (!apiKey) {
      throw new Error('OpenAI API key is required')
    }
    
    this.client = new OpenAI({
      apiKey: apiKey,
      dangerouslyAllowBrowser: true
    })
    this.isInitialized = true
  }

  async generateQuestions(examId, domains, questionCount = 100, difficulty = 'intermediate') {
    if (!this.isInitialized) {
      throw new Error('OpenAI service not initialized. Please provide an API key.')
    }

    const exam = getExam(examId)
    const selectedDomains = domains.map(d => exam.domains[d])
    const questionsPerDomain = Math.floor(questionCount / domains.length)
    const remainingQuestions = questionCount % domains.length

    const allQuestions = []

    for (let i = 0; i < domains.length; i++) {
      const domain = selectedDomains[i]
      const domainNumber = domains[i]
      const questionsForThisDomain = questionsPerDomain + (i < remainingQuestions ? 1 : 0)

      const prompt = this.createPrompt(exam, domain, domainNumber, questionsForThisDomain, difficulty)
      
      try {
        const response = await this.client.chat.completions.create({
          model: MODEL,
          messages: [
            {
              role: "system",
              content: `You are an expert ${exam.expertRole} who creates challenging and realistic practice questions for the ${exam.name} (${exam.id}) certification exam. You MUST respond with ONLY valid JSON in the exact format specified. Do not include any explanatory text, markdown formatting, or code blocks. Start your response directly with { and end with }.`
            },
            {
              role: "user", 
              content: prompt
            }
          ],
          // gpt-6-luna is a reasoning model: it takes max_completion_tokens (which
          // includes reasoning tokens) instead of max_tokens, and no temperature.
          reasoning_effort: 'low',
          response_format: { type: 'json_object' },
          max_completion_tokens: 16000
        })

        let questionsText = response.choices[0].message.content.trim()
        
        // Clean up potential formatting issues
        if (questionsText.startsWith('```json')) {
          questionsText = questionsText.replace(/^```json\s*/, '').replace(/\s*```$/, '')
        }
        if (questionsText.startsWith('```')) {
          questionsText = questionsText.replace(/^```\s*/, '').replace(/\s*```$/, '')
        }
        
        // Ensure the response starts and ends with proper JSON brackets
        if (!questionsText.startsWith('{')) {
          const jsonStart = questionsText.indexOf('{')
          if (jsonStart !== -1) {
            questionsText = questionsText.substring(jsonStart)
          }
        }
        if (!questionsText.endsWith('}')) {
          const jsonEnd = questionsText.lastIndexOf('}')
          if (jsonEnd !== -1) {
            questionsText = questionsText.substring(0, jsonEnd + 1)
          }
        }

        let domainQuestions
        try {
          domainQuestions = JSON.parse(questionsText)
        } catch (parseError) {
          console.error(`Raw response for domain ${domainNumber}:`, questionsText)
          throw new Error(`Invalid JSON response for domain ${domainNumber}. Please try again.`)
        }
        
        // Add domain metadata to each question
        const questionsWithMetadata = domainQuestions.questions.map((q, index) => ({
          ...q,
          id: `${domainNumber}-${index + 1}`,
          domain: domainNumber,
          domainName: domain.name
        }))

        allQuestions.push(...questionsWithMetadata)
      } catch (error) {
        console.error(`Error generating questions for domain ${domainNumber}:`, error)
        throw new Error(`Failed to generate questions for domain ${domainNumber}: ${error.message}`)
      }
    }

    return this.shuffleArray(allQuestions)
  }

  createPrompt(exam, domain, domainNumber, questionCount, difficulty) {
    const difficultyDescriptions = {
      beginner: "Entry-level questions focusing on basic concepts and fundamental AWS services",
      intermediate: "Intermediate questions requiring practical application and best practices",
      advanced: "Advanced questions with complex multi-service scenarios and architectural decisions"
    }

    return `Create ${questionCount} ${exam.name} (${exam.id}) exam questions for Domain ${domainNumber}: ${domain.name}
Difficulty: ${difficulty}

Subdomains: ${domain.subdomains.join(', ')}

REQUIREMENTS:
- Scenario-based questions with realistic business contexts
- Focus on AWS Well-Architected Framework (Security, Reliability, Performance, Cost, Operations)
- Test ${exam.focus}, not definitions
- Include troubleshooting and comparison scenarios
- Use patterns like ${exam.questionPatterns}
- Distribute the correct answer evenly across A, B, C, and D (do not favor any letter)

KEY FOCUS AREAS:
${exam.keyFocusAreas.map(a => `- ${a}`).join('\n')}

DISTRACTOR GUIDELINES:
- Real AWS services that aren't optimal
- Correct services with wrong configurations  
- Solutions that work but are expensive/complex
- Options missing key requirements

RESPOND WITH VALID JSON ONLY:
{
  "questions": [
    {
      "question": "A company needs to [specific scenario with requirements]...",
      "choices": {
        "A": "Specific AWS service configuration",
        "B": "Alternative AWS service configuration",
        "C": "Another AWS service configuration",
        "D": "Different AWS service configuration"
      },
      "correctAnswer": "A",
      "explanation": "Why A is correct and meets requirements. Why B/C/D are wrong (service, config, cost, missing requirement).",
      "subdomain": "Relevant subdomain"
    }
  ]
}`
  }

  shuffleArray(array) {
    const shuffled = [...array]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
  }
}

export default new OpenAIService() 