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
