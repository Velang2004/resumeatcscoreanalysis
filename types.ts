
export interface Experience {
  id: string;
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  year: string;
  gpa?: string;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  year: string;
}

export interface Project {
  id: string;
  title: string;
  technologies: string;
  description: string;
  image?: string;
}

export interface ResumeData {
  fullName: string;
  email: string;
  phone: string;
  linkedin: string;
  projectBuilt: string;
  summary: string;
  experience: Experience[];
  education: Education[];
  certifications: Certification[];
  projects: Project[];
  skills: string;
}

export interface Issue {
  type: 'grammar' | 'formatting' | 'impact' | 'keyword';
  text: string;
  suggestion: string;
  location?: string;
}

export interface GradeResult {
  atsScore: number;
  summary: string;
  issues: Issue[];
  missingKeywords: string[];
  foundKeywords: string[];
}

export enum AppMode {
  BUILDER = 'BUILDER',
  GRADER = 'GRADER',
}