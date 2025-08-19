import OpenAI from 'openai'
import { AWS_SAA_DOMAINS } from '../constants/awsDomains'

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

  async generateQuestions(domains, questionCount = 100, difficulty = 'intermediate') {
    if (!this.isInitialized) {
      throw new Error('OpenAI service not initialized. Please provide an API key.')
    }

    const selectedDomains = domains.map(d => AWS_SAA_DOMAINS[d])
    const questionsPerDomain = Math.floor(questionCount / domains.length)
    const remainingQuestions = questionCount % domains.length

    const allQuestions = []

    for (let i = 0; i < domains.length; i++) {
      const domain = selectedDomains[i]
      const domainNumber = domains[i]
      const questionsForThisDomain = questionsPerDomain + (i < remainingQuestions ? 1 : 0)

      const prompt = this.createPrompt(domain, domainNumber, questionsForThisDomain, difficulty)
      
      try {
        const response = await this.client.chat.completions.create({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: "You are an expert AWS Solutions Architect who creates challenging and realistic practice questions for the AWS SAA-C03 certification exam. You MUST respond with ONLY valid JSON in the exact format specified. Do not include any explanatory text, markdown formatting, or code blocks. Start your response directly with { and end with }."
            },
            {
              role: "user", 
              content: prompt
            }
          ],
          temperature: 0.7,
          max_tokens: 6000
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

  createPrompt(domain, domainNumber, questionCount, difficulty) {
    const difficultyDescriptions = {
      beginner: "Entry-level questions focusing on basic concepts and fundamental AWS services",
      intermediate: "Intermediate questions requiring practical application and best practices",
      advanced: "Advanced questions with complex multi-service scenarios and architectural decisions"
    }

    return `Create ${questionCount} AWS SAA-C03 exam questions for Domain ${domainNumber}: ${domain.name}
Difficulty: ${difficulty}

Subdomains: ${domain.subdomains.join(', ')}

REQUIREMENTS:
- Scenario-based questions with realistic business contexts
- Focus on AWS Well-Architected Framework (Security, Reliability, Performance, Cost, Operations)
- Test architectural decisions, not definitions
- Include troubleshooting and comparison scenarios
- Use patterns like "A company needs...", "What is the MOST cost-effective...", "Which provides HIGHEST availability..."

KEY FOCUS AREAS:
- Multi-AZ vs Single-AZ, Instance store vs EBS, Public vs Private subnets
- Security groups vs NACLs, IAM roles vs users vs resource policies
- S3 storage classes, Database choices (RDS/Aurora/DynamoDB/RedShift)
- Load balancers (ALB/NLB/CLB), Auto Scaling, CloudWatch
- VPC networking, Disaster recovery strategies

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