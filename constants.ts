import { Company, Period, User, UserRole, ClassLevel, AppStatus, Application } from './types';

// Helper to generate students
const generateStudents = (count: number, level: ClassLevel, startId: number): User[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: `s${startId + i}`,
    name: `Élève ${level} ${i + 1}`,
    email: `eleve${startId + i}@lycee.fr`,
    role: UserRole.STUDENT,
    level: level,
    skills: ['Maintenance', 'Sécurité', 'Outillage']
  }));
};

// Generate 30 students per class
const students2PMIA = generateStudents(30, ClassLevel.SECONDE, 100);
const students1MSPC = generateStudents(30, ClassLevel.PREMIERE, 200);
const studentsTMSPC = generateStudents(30, ClassLevel.TERMINALE, 300);

export const MOCK_USERS: User[] = [
  {
    id: 'admin1',
    name: 'Administrateur',
    email: 'admin@lycee.fr',
    role: UserRole.ADMIN
  },
  {
    id: 't1',
    name: 'M. Leroy (Ref. 2PMIA)',
    email: 'leroy@lycee.fr',
    role: UserRole.TEACHER
  },
  {
    id: 't2',
    name: 'Mme. Dubois (Ref. 1MSPC)',
    email: 'dubois@lycee.fr',
    role: UserRole.TEACHER
  },
  {
    id: 't3',
    name: 'M. Martin (Ref. TMSPC)',
    email: 'martin@lycee.fr',
    role: UserRole.TEACHER
  },
  ...students2PMIA,
  ...students1MSPC,
  ...studentsTMSPC
];

export const MOCK_PERIODS: Period[] = [
  {
    id: 'p1',
    label: 'PFMP 1MSPC - Toussaint',
    startDate: '2023-11-06',
    endDate: '2023-12-01',
    level: ClassLevel.PREMIERE
  },
  {
    id: 'p2',
    label: 'PFMP TMSPC - Hiver',
    startDate: '2024-01-15',
    endDate: '2024-02-09',
    level: ClassLevel.TERMINALE
  },
  {
    id: 'p3',
    label: 'PFMP 2PMIA - Découverte',
    startDate: '2024-06-03',
    endDate: '2024-06-28',
    level: ClassLevel.SECONDE
  }
];

export const MOCK_COMPANIES: Company[] = [
  {
    id: 'c1',
    name: 'Industrie Méca Ouest',
    siret: '123 456 789 00012',
    address: '12 Rue de l\'Usine',
    city: 'Nantes',
    sector: 'Agroalimentaire',
    description: 'Spécialisé dans la maintenance de lignes de production agroalimentaire.',
    history: ['2022 - Jean Dupont', '2021 - Marc Levy']
  },
  {
    id: 'c2',
    name: 'Garage Auto Precision',
    siret: '987 654 321 00034',
    address: '45 Avenue des Moteurs',
    city: 'Saint-Herblain',
    sector: 'Automobile',
    description: 'Maintenance de véhicules industriels et engins de levage.',
    history: []
  },
  {
    id: 'c3',
    name: 'Airbus Atlantic',
    siret: '444 555 666 00011',
    address: 'Zone Aéroportuaire',
    city: 'Bouguenais',
    sector: 'Aéronautique',
    description: 'Assemblage et maintenance aéronautique. Exigences de sécurité élevées.',
    history: ['2023 - Sarah Connor']
  },
  {
    id: 'c4',
    name: 'SNCF Technicentre',
    siret: '111 222 333 44455',
    address: 'Boulevard de la Gare',
    city: 'Nantes',
    sector: 'Ferroviaire',
    description: 'Maintenance du matériel roulant ferroviaire (TER, TGV).',
    history: ['2020 - Paul Bismuth']
  }
];

// Initial empty applications
export const INITIAL_APPLICATIONS: Application[] = [];