// SOURCE OF TRUTH - DO NOT DUPLICATE
export interface Agent {
  id: string;           // 'pm', 'ba', etc.
  name: string;         // 'Sophie (Product Manager)'
  avatar: string;       // '/avatars/sophie-pm.png' or placeholder
  description: string;
  estimatedTime: number; // in minutes, for estimation
  required: boolean;
}

// Hardcoded agent definitions corresponding to backend IDs
export const AGENTS: Agent[] = [
  {
    id: 'pm',
    name: 'Sophie (Product Manager)',
    avatar: 'https://picsum.photos/seed/pm/200/200', // Placeholder as explicit assets might be missing in env
    description: 'Defines project scope, creates user stories, and oversees the entire lifecycle.',
    estimatedTime: 5,
    required: true
  },
  {
    id: 'ba',
    name: 'Olivia (Business Analyst)',
    avatar: 'https://picsum.photos/seed/ba/200/200',
    description: 'Analyzes requirements, refines acceptance criteria, and ensures business alignment.',
    estimatedTime: 8,
    required: true
  },
  {
    id: 'architect',
    name: 'Marcus (Solution Architect)',
    avatar: 'https://picsum.photos/seed/arch/200/200',
    description: 'Designs the technical architecture, data models, and security constraints.',
    estimatedTime: 10,
    required: true
  },
  {
    id: 'apex',
    name: 'Diego (Apex Developer)',
    avatar: 'https://picsum.photos/seed/apex/200/200',
    description: 'Implements backend logic, triggers, and batch classes in Apex.',
    estimatedTime: 15,
    required: false
  },
  {
    id: 'lwc',
    name: 'Zara (LWC Developer)',
    avatar: 'https://picsum.photos/seed/lwc/200/200',
    description: 'Builds modern, responsive user interfaces using Lightning Web Components.',
    estimatedTime: 15,
    required: false
  },
  {
    id: 'admin',
    name: 'Raj (Admin)',
    avatar: 'https://picsum.photos/seed/admin/200/200',
    description: 'Configures objects, fields, layouts, and declarative automation (Flows).',
    estimatedTime: 12,
    required: false
  },
  {
    id: 'qa',
    name: 'Elena (QA Engineer)',
    avatar: 'https://picsum.photos/seed/qa/200/200',
    description: 'Executes test plans, verifies acceptance criteria, and reports bugs.',
    estimatedTime: 10,
    required: false
  },
  {
    id: 'devops',
    name: 'Jordan (DevOps)',
    avatar: 'https://picsum.photos/seed/devops/200/200',
    description: 'Manages deployments, CI/CD pipelines, and environment synchronization.',
    estimatedTime: 5,
    required: false
  },
  {
    id: 'data',
    name: 'Aisha (Data Specialist)',
    avatar: 'https://picsum.photos/seed/data/200/200',
    description: 'Handles data migration, transformation, and seed data generation.',
    estimatedTime: 8,
    required: false
  },
  {
    id: 'trainer',
    name: 'Lucas (Trainer)',
    avatar: 'https://picsum.photos/seed/train/200/200',
    description: 'Creates training materials, user guides, and release notes.',
    estimatedTime: 5,
    required: false
  }
];

export const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:8001';