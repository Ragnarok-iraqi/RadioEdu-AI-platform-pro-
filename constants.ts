
export const COLORS = {
  navy: '#0A1628',
  darkBlue: '#1A2642',
  teal: '#1E3A5F',
  cyan: '#00D9FF',
  green: '#48BB78',
  bgDark: '#0D1117',
  surfaceDark: '#161B22',
  borderGray: '#30363D',
  textWhite: '#FFFFFF',
  textGray: '#8B949E',
  warningGold: '#D29922'
};

export interface PositionData {
  label: string;
  category: 'HEAD' | 'UPPER' | 'LOWER' | 'TORSO';
  bodyPart: string;
  angleInfo: string;
  distance: string;
  exposureTime: string;
  setupImageUrl: string;
  galleryUrls: string[]; // صور إضافية للمعرض في الغرفة
  keyPoints: string[];
  rotation: [number, number, number];
  cameraPos: [number, number, number];
  clinicalSteps: string[];
  techParams: {
    kvp: string;
    mas: string;
    sid: string;
    grid: string;
    collimation: string;
    breathing: string;
  };
  medicalAlert: string;
  aiReport: {
    score: number;
    findings: string[];
    improvements: string[];
    xp: number;
  };
  hotspots: {
    position: [number, number, number];
    title: string;
    info: string;
  }[];
}

export const RADIOLOGY_POSITIONS: Record<string, PositionData> = {
  CHEST_PA: { 
    label: 'صدر (PA)', 
    category: 'TORSO',
    bodyPart: 'Chest',
    angleInfo: 'Perpendicular',
    distance: '180 cm',
    exposureTime: '0.02s',
    setupImageUrl: 'https://images.unsplash.com/photo-1579154235828-4519f39f9394?q=80&w=1200',
    galleryUrls: [
      'https://images.unsplash.com/photo-1579154235828-4519f39f9394?q=80&w=1200',
      'https://images.unsplash.com/photo-1530210124550-912dc1381cb8?q=80&w=1200',
      'https://images.unsplash.com/photo-1516062423079-7ca13cdc7f5a?q=80&w=1200'
    ],
    keyPoints: ['Include lung apices', 'Scapulae clear', 'No rotation'],
    rotation: [0, Math.PI, 0],
    cameraPos: [0, 1, 4],
    clinicalSteps: ['Remove jewelry', 'Standing position', 'Roll shoulders forward', 'Full inspiration'],
    techParams: { kvp: '115', mas: '3', sid: '180 cm', grid: 'Yes', collimation: 'Full Lung', breathing: 'Inspiration' },
    medicalAlert: 'High kVp technique is preferred for chest imaging.',
    aiReport: { score: 94, findings: ['Correct T7 centering'], improvements: [], xp: 250 },
    hotspots: []
  },
  KNEE_AP: { 
    label: 'ركبة (AP)', 
    category: 'LOWER',
    bodyPart: 'Knee',
    angleInfo: '0-5 degrees cephalic',
    distance: '100 cm',
    exposureTime: '0.05s',
    setupImageUrl: 'https://images.unsplash.com/photo-1516062423079-7ca13cdc7f5a?q=80&w=1200',
    galleryUrls: [
      'https://images.unsplash.com/photo-1516062423079-7ca13cdc7f5a?q=80&w=1200',
      'https://images.unsplash.com/photo-1530210124550-912dc1381cb8?q=80&w=1200',
      'https://images.unsplash.com/photo-1579154235828-4519f39f9394?q=80&w=1200'
    ],
    keyPoints: ['Open joint space', 'Symmetrical condyles', 'Patella centered'],
    rotation: [0, 0, 0],
    cameraPos: [0, 0, 3],
    clinicalSteps: ['Patient supine', 'Leg fully extended', 'CR to mid-patella'],
    techParams: { kvp: '65', mas: '6', sid: '100 cm', grid: 'No', collimation: '8x10 inches', breathing: 'Still' },
    medicalAlert: 'Ensure leg is not rotated internally or externally.',
    aiReport: { score: 88, findings: ['Good joint space visualization'], improvements: ['Slight internal rotation'], xp: 180 },
    hotspots: []
  },
  SKULL_AP: {
    label: 'جمجمة (AP)',
    category: 'HEAD',
    bodyPart: 'Skull',
    angleInfo: 'Perpendicular',
    distance: '100 cm',
    exposureTime: '0.1s',
    setupImageUrl: 'https://images.unsplash.com/photo-1530210124550-912dc1381cb8?q=80&w=1200',
    galleryUrls: [
      'https://images.unsplash.com/photo-1530210124550-912dc1381cb8?q=80&w=1200',
      'https://images.unsplash.com/photo-1516062423079-7ca13cdc7f5a?q=80&w=1200'
    ],
    keyPoints: ['Petrous ridges in lower 1/3 of orbits', 'Symmetrical calvarium'],
    rotation: [0, 0, 0],
    cameraPos: [0, 1.6, 3],
    clinicalSteps: ['Patient supine', 'OML perpendicular', 'CR to glabella'],
    techParams: { kvp: '80', mas: '20', sid: '100 cm', grid: 'Yes', collimation: 'Full Skull', breathing: 'Suspend' },
    medicalAlert: 'Remove all hair pins and glasses.',
    aiReport: { score: 82, findings: [], improvements: [], xp: 150 },
    hotspots: []
  },
  ELBOW_LAT: {
    label: 'مرفق (Lateral)',
    category: 'UPPER',
    bodyPart: 'Elbow',
    angleInfo: '90 degree flexed',
    distance: '100 cm',
    exposureTime: '0.04s',
    setupImageUrl: 'https://images.unsplash.com/photo-1530210124550-912dc1381cb8?q=80&w=1200',
    galleryUrls: [
      'https://images.unsplash.com/photo-1530210124550-912dc1381cb8?q=80&w=1200'
    ],
    keyPoints: ['Superimposed humerus and radius/ulna'],
    rotation: [0, 0, 0],
    cameraPos: [0, 0.8, 2.5],
    clinicalSteps: ['Patient seated', 'Elbow 90 flex', 'Thumb up'],
    techParams: { kvp: '55', mas: '4', sid: '100 cm', grid: 'No', collimation: '5x7 inches', breathing: 'Still' },
    medicalAlert: 'Ensure true lateral position.',
    aiReport: { score: 90, findings: [], improvements: [], xp: 120 },
    hotspots: []
  }
};

export type PositionKey = keyof typeof RADIOLOGY_POSITIONS;

export const MOCK_USER = {
  name: 'Dr. Alomed',
  initials: 'MA',
  role: 'Radiologist',
  xp: 15780,
  level: 4,
  followers: 4700
};

export const MOCK_CASES = [
  {
    id: '1',
    title: 'Femur Fracture - Trauma Case',
    description: 'Male, 35 years, motorcycle accident',
    difficulty: 'HARD',
    category: 'Emergency',
    modality: 'XRAY',
    bodyRegion: 'Lower Limb',
    clinicalHistory: 'Patient presented with severe pain and deformity.',
    thumbnailUrl: 'https://picsum.photos/seed/fracture/400/300',
    xpReward: 500,
    timeLimit: 15
  }
];
