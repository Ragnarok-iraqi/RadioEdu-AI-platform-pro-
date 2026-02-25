
export enum UserRole {
  STUDENT = 'STUDENT',
  TECHNICIAN = 'TECHNICIAN',
  RADIOLOGIST = 'RADIOLOGIST',
  EDUCATOR = 'EDUCATOR',
  ADMIN = 'ADMIN'
}

export enum CaseDifficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD'
}

export interface Case {
  id: string;
  title: string;
  description: string;
  difficulty: CaseDifficulty;
  category: string;
  modality: 'XRAY' | 'CT' | 'MRI';
  bodyRegion: string;
  clinicalHistory: string;
  thumbnailUrl: string;
  xpReward: number;
  timeLimit: number;
}

export interface Message {
  role: 'user' | 'model';
  content: string;
  timestamp: string;
  analysis?: AIAnalysis;
}

export interface AIAnalysis {
  findings: string[];
  diagnosis: string[];
  confidence: number;
  recommendations: string[];
}

export interface User {
  name: string;
  initials: string;
  role: UserRole;
  xp_points: number;
  level: number;
  followers: number;
}
