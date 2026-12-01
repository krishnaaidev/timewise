import { Subject } from '../types/timetable';

export const INITIAL_SUBJECTS: Subject[] = [
  {
    id: 'sub-cs',
    name: 'Computer Networks',
    shortCode: 'CN',
    color: '#6366F1', // Indigo
    icon: 'server',
  },
  {
    id: 'sub-algo',
    name: 'Design & Analysis of Algorithms',
    shortCode: 'DAA',
    color: '#EC4899', // Pink
    icon: 'code',
  },
  {
    id: 'sub-db',
    name: 'Database Management Systems',
    shortCode: 'DBMS',
    color: '#06B6D4', // Cyan
    icon: 'database',
  },
  {
    id: 'sub-ai',
    name: 'Artificial Intelligence',
    shortCode: 'AI',
    color: '#8B5CF6', // Purple
    icon: 'cpu',
  },
  {
    id: 'sub-math',
    name: 'Discrete Mathematics',
    shortCode: 'MATH',
    color: '#F59E0B', // Amber
    icon: 'percent',
  },
  {
    id: 'sub-break',
    name: 'Lunch & Rest Break',
    shortCode: 'BREAK',
    color: '#10B981', // Emerald
    icon: 'coffee',
  },
  {
    id: 'sub-exercise',
    name: 'Workout & Fitness',
    shortCode: 'FIT',
    color: '#F97316', // Orange
    icon: 'activity',
  },
  {
    id: 'sub-self',
    name: 'Self Study & Homework',
    shortCode: 'STUDY',
    color: '#14B8A6', // Teal
    icon: 'book-open',
  },
];
