export const AWS_SAA_DOMAINS = {
  1: {
    name: "Design Resilient Architectures",
    weight: 30,
    subdomains: [
      "Design a multi-tier architecture solution",
      "Design highly available and/or fault-tolerant architectures",
      "Design decoupling mechanisms using AWS services",
      "Choose appropriate resilient storage"
    ]
  },
  2: {
    name: "Design High-Performing Architectures", 
    weight: 28,
    subdomains: [
      "Identify elastic and scalable compute solutions for a workload",
      "Select high-performing and scalable storage solutions for a workload",
      "Select high-performing networking solutions for a workload",
      "Choose high-performing database solutions for a workload"
    ]
  },
  3: {
    name: "Design Secure Applications and Architectures",
    weight: 24,
    subdomains: [
      "Design secure access to AWS resources",
      "Design secure application tiers",
      "Select appropriate data security options"
    ]
  },
  4: {
    name: "Design Cost-Optimized Architectures",
    weight: 18,
    subdomains: [
      "Identify cost-effective storage solutions",
      "Identify cost-effective compute and database services",
      "Design cost-optimized network architectures"
    ]
  }
}

export const getDomainByNumber = (domainNumber) => {
  return AWS_SAA_DOMAINS[domainNumber]
}

export const getAllDomains = () => {
  return Object.entries(AWS_SAA_DOMAINS).map(([number, domain]) => ({
    number: parseInt(number),
    ...domain
  }))
} 