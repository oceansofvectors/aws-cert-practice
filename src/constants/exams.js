// Exam definitions. To add an exam, add an entry to EXAMS with its domains
// (from the official AWS exam guide) and the prompt details used to generate questions.

export const EXAMS = {
  'SAA-C03': {
    id: 'SAA-C03',
    shortName: 'SAA',
    name: 'AWS Certified Solutions Architect - Associate',
    secondsPerQuestion: 90,
    expertRole: 'AWS Solutions Architect',
    focus: 'architectural decisions',
    questionPatterns: '"A company needs...", "What is the MOST cost-effective...", "Which provides HIGHEST availability..."',
    keyFocusAreas: [
      'Multi-AZ vs Single-AZ, Instance store vs EBS, Public vs Private subnets',
      'Security groups vs NACLs, IAM roles vs users vs resource policies',
      'S3 storage classes, Database choices (RDS/Aurora/DynamoDB/RedShift)',
      'Load balancers (ALB/NLB/CLB), Auto Scaling, CloudWatch',
      'VPC networking, Disaster recovery strategies'
    ],
    domains: {
      1: {
        name: 'Design Resilient Architectures',
        weight: 30,
        subdomains: [
          'Design a multi-tier architecture solution',
          'Design highly available and/or fault-tolerant architectures',
          'Design decoupling mechanisms using AWS services',
          'Choose appropriate resilient storage'
        ]
      },
      2: {
        name: 'Design High-Performing Architectures',
        weight: 28,
        subdomains: [
          'Identify elastic and scalable compute solutions for a workload',
          'Select high-performing and scalable storage solutions for a workload',
          'Select high-performing networking solutions for a workload',
          'Choose high-performing database solutions for a workload'
        ]
      },
      3: {
        name: 'Design Secure Applications and Architectures',
        weight: 24,
        subdomains: [
          'Design secure access to AWS resources',
          'Design secure application tiers',
          'Select appropriate data security options'
        ]
      },
      4: {
        name: 'Design Cost-Optimized Architectures',
        weight: 18,
        subdomains: [
          'Identify cost-effective storage solutions',
          'Identify cost-effective compute and database services',
          'Design cost-optimized network architectures'
        ]
      }
    }
  },

  'SOA-C03': {
    id: 'SOA-C03',
    shortName: 'CloudOps',
    name: 'AWS Certified CloudOps Engineer - Associate',
    secondsPerQuestion: 90,
    expertRole: 'AWS CloudOps Engineer',
    focus: 'operational tasks: deploying, monitoring, troubleshooting, and remediating workloads',
    questionPatterns: '"A CloudOps engineer must...", "Which solution will meet these requirements with the LEAST operational overhead?", "What should the engineer do to troubleshoot..."',
    keyFocusAreas: [
      'CloudWatch metrics, alarms (including composite alarms), Logs Insights, metric filters, CloudWatch agent, dashboards',
      'EventBridge rules, SNS notifications, Systems Manager (Automation, Run Command, Patch Manager, Session Manager, Parameter Store)',
      'CloudFormation stacks/StackSets/drift, CDK, EC2 Image Builder, AWS Config rules and remediation',
      'Auto Scaling policies, ELB health checks, Multi-AZ RDS/Aurora, read replicas, RDS Proxy, ElastiCache, DynamoDB/DAX',
      'AWS Backup, EBS snapshots, S3 versioning/replication/lifecycle, RTO/RPO-driven restores',
      'IAM policies and troubleshooting, Organizations/SCPs, KMS, Secrets Manager, GuardDuty, Security Hub, Inspector, CloudTrail',
      'VPC routing, security groups vs NACLs, VPC Flow Logs, Transit Gateway, PrivateLink, Network Firewall, Route 53 routing policies, CloudFront, WAF'
    ],
    domains: {
      1: {
        name: 'Monitoring, Logging, Analysis, Remediation, and Performance Optimization',
        weight: 22,
        subdomains: [
          'Implement metrics, alarms, and filters by using AWS monitoring and logging services',
          'Identify and remediate issues by using monitoring and availability metrics',
          'Implement performance optimization strategies for compute, storage, and database resources'
        ]
      },
      2: {
        name: 'Reliability and Business Continuity',
        weight: 22,
        subdomains: [
          'Implement scalability and elasticity',
          'Implement highly available and resilient environments',
          'Implement backup and restore strategies'
        ]
      },
      3: {
        name: 'Deployment, Provisioning, and Automation',
        weight: 22,
        subdomains: [
          'Provision and maintain cloud resources',
          'Automate the management of existing resources'
        ]
      },
      4: {
        name: 'Security and Compliance',
        weight: 16,
        subdomains: [
          'Implement and manage security and compliance tools and policies',
          'Implement strategies to protect data and infrastructure'
        ]
      },
      5: {
        name: 'Networking and Content Delivery',
        weight: 18,
        subdomains: [
          'Implement and optimize networking features and connectivity',
          'Configure domains, DNS services, and content delivery',
          'Troubleshoot network connectivity issues'
        ]
      }
    }
  },

  'DVA-C03': {
    id: 'DVA-C03',
    shortName: 'Developer',
    name: 'AWS Certified Developer - Associate',
    secondsPerQuestion: 90,
    expertRole: 'AWS developer',
    focus: 'application development decisions: writing, securing, deploying, debugging, and optimizing code that uses AWS services',
    questionPatterns: '"A developer is building an application that...", "Which solution will meet these requirements with the LEAST development effort?", "What should the developer do to resolve this error?"',
    keyFocusAreas: [
      'Lambda: event sources, concurrency, layers, environment variables, destinations, error handling and retries, cold starts, memory/timeout tuning',
      'API Gateway, SQS, SNS, EventBridge, Step Functions; idempotency and event-driven patterns; SDK retries with exponential backoff',
      'DynamoDB keys, indexes (GSI/LSI), query vs scan, capacity modes, streams, DAX, conditional writes; S3, ElastiCache caching strategies',
      'IAM roles and policies for applications, STS, Cognito user pools vs identity pools, KMS envelope encryption, Secrets Manager vs Parameter Store',
      'Security risks of integrating AI services (Bedrock): prompt injection, data exposure, least-privilege access to models',
      'SAM, CDK, CloudFormation, Elastic Beanstalk, container images in ECR; CodePipeline, CodeBuild, CodeDeploy; canary, linear, blue/green deployments; AppConfig',
      'CloudWatch Logs, metrics, embedded metric format, X-Ray tracing, CloudTrail; root cause analysis of throttling, permission, and timeout errors'
    ],
    domains: {
      1: {
        name: 'Development with AWS Services',
        weight: 30,
        subdomains: [
          'Develop code for applications that are hosted on AWS',
          'Develop code for AWS Lambda',
          'Use data stores during application development'
        ]
      },
      2: {
        name: 'Security',
        weight: 26,
        subdomains: [
          'Implement authentication and authorization mechanisms for applications and AWS services',
          'Implement encryption and manage sensitive data by using AWS services',
          'Identify and mitigate security risks associated with using and integrating AI services into application development'
        ]
      },
      3: {
        name: 'Testing and Deployment',
        weight: 22,
        subdomains: [
          'Prepare application artifacts to be deployed to AWS',
          'Implement and automate application testing in AWS environments',
          'Deploy code by using AWS continuous integration and continuous delivery (CI/CD) services'
        ]
      },
      4: {
        name: 'Troubleshooting and Optimization',
        weight: 22,
        subdomains: [
          'Assist in a root cause analysis',
          'Apply logging, monitoring, and observability best practices',
          'Optimize applications by using AWS services and features'
        ]
      }
    }
  },

  'AIP-C01': {
    id: 'AIP-C01',
    shortName: 'GenAI Developer',
    name: 'AWS Certified Generative AI Developer - Professional',
    secondsPerQuestion: 144, // real exam: 75 questions in 180 minutes
    expertRole: 'AWS generative AI developer',
    focus: 'design and implementation decisions for production generative AI applications on AWS',
    questionPatterns: '"A company is building a generative AI application...", "Which solution will meet these requirements with the LEAST operational overhead?", "What should the developer do to reduce hallucinations / latency / cost..."',
    keyFocusAreas: [
      'Amazon Bedrock model selection and configuration, inference parameters, provisioned throughput, cross-Region inference, model customization vs prompting',
      'RAG: Bedrock Knowledge Bases, chunking and embedding strategies (Titan embeddings), vector stores (OpenSearch vector/hybrid search, Aurora pgvector), reranking',
      'Prompt engineering and Bedrock Prompt Management / Prompt Flows; structured output and prompt governance',
      'Agentic AI: Bedrock Agents and AgentCore, Strands Agents, tool use, Model Context Protocol (MCP), Step Functions orchestration patterns',
      'Bedrock Guardrails, PII detection (Comprehend, Macie), data privacy, IAM and KMS for GenAI workloads, responsible AI and governance',
      'Deployment and integration: SageMaker AI endpoints and JumpStart, Lambda, API Gateway, streaming responses, EventBridge/SQS patterns',
      'Cost and performance: token usage, caching, model right-sizing, batching; monitoring with CloudWatch, Bedrock model invocation logs, X-Ray',
      'Evaluation and troubleshooting: Bedrock Model Evaluations, agent evaluation, hallucination and retrieval-quality diagnosis'
    ],
    domains: {
      1: {
        name: 'Foundation Model Integration, Data Management, and Compliance',
        weight: 31,
        subdomains: [
          'Analyze requirements and design GenAI solutions',
          'Select and configure FMs',
          'Implement data validation and processing pipelines for FM consumption',
          'Design and implement vector store solutions',
          'Design retrieval mechanisms for FM augmentation',
          'Implement prompt engineering strategies and governance for FM interactions'
        ]
      },
      2: {
        name: 'Implementation and Integration',
        weight: 26,
        subdomains: [
          'Implement agentic AI solutions and tool integrations',
          'Implement model deployment strategies',
          'Design and implement enterprise integration architectures',
          'Implement FM API integrations',
          'Implement application integration patterns and development tools'
        ]
      },
      3: {
        name: 'AI Safety, Security, and Governance',
        weight: 20,
        subdomains: [
          'Implement input and output safety controls',
          'Implement data security and privacy controls',
          'Implement AI governance and compliance mechanisms',
          'Implement responsible AI principles'
        ]
      },
      4: {
        name: 'Operational Efficiency and Optimization for GenAI Applications',
        weight: 12,
        subdomains: [
          'Implement cost optimization and resource efficiency strategies',
          'Optimize application performance',
          'Implement monitoring systems for GenAI applications'
        ]
      },
      5: {
        name: 'Testing, Validation, and Troubleshooting',
        weight: 11,
        subdomains: [
          'Implement evaluation systems for GenAI',
          'Troubleshoot GenAI applications'
        ]
      }
    }
  }
}

export const DEFAULT_EXAM_ID = 'SAA-C03'

export const getExam = (examId) => EXAMS[examId] || EXAMS[DEFAULT_EXAM_ID]

export const getAllExams = () => Object.values(EXAMS)

export const getDomainByNumber = (examId, domainNumber) => {
  return getExam(examId).domains[domainNumber]
}

export const getAllDomains = (examId) => {
  return Object.entries(getExam(examId).domains).map(([number, domain]) => ({
    number: parseInt(number),
    ...domain
  }))
}
