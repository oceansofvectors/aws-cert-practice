import OpenAI from 'openai'
import { getExam } from '../constants/exams'

const MODEL = import.meta.env.VITE_OPENAI_MODEL || 'gpt-6-luna'
const BATCH_SIZE = 5 // questions per request
const MAX_CONCURRENT_REQUESTS = 6
const MAX_ATTEMPTS = 2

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

  async generateQuestions(examId, domains, questionCount = 100, difficulty = 'intermediate', onProgress) {
    if (!this.isInitialized) {
      throw new Error('OpenAI service not initialized. Please provide an API key.')
    }

    const exam = getExam(examId)
    const questionsPerDomain = Math.floor(questionCount / domains.length)
    const remainingQuestions = questionCount % domains.length

    // Split each domain's share into small batches so requests can run in
    // parallel. Each batch focuses on one subdomain (rotating) to spread
    // coverage and reduce near-duplicate questions across batches.
    const batches = []
    domains.forEach((domainNumber, i) => {
      const domain = exam.domains[domainNumber]
      let left = questionsPerDomain + (i < remainingQuestions ? 1 : 0)
      let batchIndex = 0
      while (left > 0) {
        const size = Math.min(BATCH_SIZE, left)
        batches.push({
          domainNumber,
          domain,
          batchIndex,
          size,
          focusSubdomain: domain.subdomains[batchIndex % domain.subdomains.length]
        })
        left -= size
        batchIndex++
      }
    })

    let completed = 0
    onProgress?.(0, questionCount)

    const results = await this.runWithConcurrency(batches, MAX_CONCURRENT_REQUESTS, async (batch) => {
      const questions = await this.generateBatchWithRetry(exam, batch, difficulty)
      completed += questions.length
      onProgress?.(Math.min(completed, questionCount), questionCount)
      return questions
    })

    return this.shuffleArray(results.flat())
  }

  async generateBatchWithRetry(exam, batch, difficulty) {
    let lastError
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      try {
        return await this.generateBatch(exam, batch, difficulty)
      } catch (error) {
        lastError = error
        // Don't retry errors that will fail again (bad key, no credits, bad request)
        if ([400, 401, 403, 404].includes(error.status) || error.code === 'credit_balance_exhausted' || error.code === 'insufficient_quota') break
        console.warn(`Domain ${batch.domainNumber} batch ${batch.batchIndex + 1} failed (attempt ${attempt}):`, error.message)
      }
    }
    throw new Error(`Failed to generate questions for domain ${batch.domainNumber}: ${lastError.message}`)
  }

  async generateBatch(exam, batch, difficulty) {
    const { domainNumber, domain, batchIndex, size, focusSubdomain } = batch
    const prompt = this.createPrompt(exam, domain, domainNumber, size, difficulty, focusSubdomain)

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

    let questionsText = (response.choices[0].message.content || '').trim()

    // Clean up potential formatting issues
    questionsText = questionsText.replace(/^```(?:json)?\s*/, '').replace(/\s*```$/, '')
    const jsonStart = questionsText.indexOf('{')
    const jsonEnd = questionsText.lastIndexOf('}')
    if (jsonStart !== -1 && jsonEnd !== -1) {
      questionsText = questionsText.substring(jsonStart, jsonEnd + 1)
    }

    let parsed
    try {
      parsed = JSON.parse(questionsText)
    } catch (parseError) {
      console.error(`Raw response for domain ${domainNumber}:`, questionsText)
      throw new Error(`Invalid JSON response for domain ${domainNumber}. Please try again.`)
    }

    const valid = (parsed.questions || []).filter(q =>
      q.question && q.choices && ['A', 'B', 'C', 'D'].every(k => q.choices[k]) && q.choices[q.correctAnswer]
    )
    if (valid.length === 0) {
      throw new Error(`No valid questions returned for domain ${domainNumber}`)
    }

    return valid.slice(0, size).map((q, index) => ({
      ...q,
      // Snap the subdomain to the official name so results group correctly
      subdomain: domain.subdomains.includes(q.subdomain) ? q.subdomain : focusSubdomain,
      id: `${domainNumber}-${batchIndex + 1}-${index + 1}`,
      domain: domainNumber,
      domainName: domain.name
    }))
  }

  async runWithConcurrency(items, limit, worker) {
    const results = new Array(items.length)
    let next = 0
    const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++
        results[i] = await worker(items[i])
      }
    })
    await Promise.all(runners)
    return results
  }

  createPrompt(exam, domain, domainNumber, questionCount, difficulty, focusSubdomain) {
    const difficultyDescriptions = {
      beginner: "Entry-level questions focusing on basic concepts and fundamental AWS services",
      intermediate: "Intermediate questions requiring practical application and best practices",
      advanced: "Advanced questions with complex multi-service scenarios and architectural decisions"
    }

    return `Create ${questionCount} ${exam.name} (${exam.id}) exam questions for Domain ${domainNumber}: ${domain.name}
Difficulty: ${difficulty}

Subdomains: ${domain.subdomains.join(', ')}
${focusSubdomain ? `Focus primarily on this subdomain: ${focusSubdomain}\n` : ''}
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