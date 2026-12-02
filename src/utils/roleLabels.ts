import { WorkspaceMode } from '../types/auth';
import { SlotType } from '../types/timetable';

export interface RoleLabels {
  roleDisplayName: string;
  entitySingular: string;
  entityPlural: string;
  entityPlaceholder: string;
  codePlaceholder: string;
  slotTitleAdd: string;
  slotTitleEdit: string;
  slotFallbackName: string;
  roomLabel: string;
  buildingLabel: string;
  profileField1Placeholder: string;
  profileField2Placeholder: string;
  slotTypeLabels: Record<SlotType, string>;
}

const ROLE_CONFIG: Record<WorkspaceMode, RoleLabels> = {
  college: {
    roleDisplayName: 'College Student',
    entitySingular: 'Subject',
    entityPlural: 'Subjects',
    entityPlaceholder: 'e.g. Operating Systems',
    codePlaceholder: 'e.g. OS',
    slotTitleAdd: 'Add Recurring Slot',
    slotTitleEdit: 'Edit Recurring Slot',
    slotFallbackName: 'Academic Slot',
    roomLabel: 'Room / Lab',
    buildingLabel: 'Building',
    profileField1Placeholder: 'Institution',
    profileField2Placeholder: 'Semester',
    slotTypeLabels: {
      lecture: 'lecture',
      lab: 'lab',
      tutorial: 'tutorial',
      break: 'break',
      exercise: 'exercise',
      self_study: 'self study',
    },
  },
  school: {
    roleDisplayName: 'School Student',
    entitySingular: 'Subject',
    entityPlural: 'Subjects',
    entityPlaceholder: 'e.g. Mathematics',
    codePlaceholder: 'e.g. MATH',
    slotTitleAdd: 'Add Class Period',
    slotTitleEdit: 'Edit Class Period',
    slotFallbackName: 'Class Period',
    roomLabel: 'Classroom',
    buildingLabel: 'Block / Wing',
    profileField1Placeholder: 'School Name',
    profileField2Placeholder: 'Class / Grade',
    slotTypeLabels: {
      lecture: 'class',
      lab: 'practical',
      tutorial: 'homework',
      break: 'recess',
      exercise: 'sports / PT',
      self_study: 'self study',
    },
  },
  office: {
    roleDisplayName: 'Office Work',
    entitySingular: 'Project',
    entityPlural: 'Projects',
    entityPlaceholder: 'e.g. Q4 Product Launch',
    codePlaceholder: 'e.g. Q4',
    slotTitleAdd: 'Add Work / Meeting Slot',
    slotTitleEdit: 'Edit Work / Meeting Slot',
    slotFallbackName: 'Work Session',
    roomLabel: 'Meeting Room / Link',
    buildingLabel: 'Office / Team',
    profileField1Placeholder: 'Company',
    profileField2Placeholder: 'Role / Designation',
    slotTypeLabels: {
      lecture: 'meeting',
      lab: 'deep work',
      tutorial: 'review',
      break: 'break',
      exercise: 'standup',
      self_study: 'focus block',
    },
  },
  competitive: {
    roleDisplayName: 'Exam / Gap Prep',
    entitySingular: 'Subject',
    entityPlural: 'Subjects',
    entityPlaceholder: 'e.g. Quantitative Aptitude / Polity',
    codePlaceholder: 'e.g. UPSC',
    slotTitleAdd: 'Add Prep / Mock Slot',
    slotTitleEdit: 'Edit Prep / Mock Slot',
    slotFallbackName: 'Prep Session',
    roomLabel: 'Coaching / Library',
    buildingLabel: 'Desk / Batch',
    profileField1Placeholder: 'Target Exam (SSC / UPSC / GATE / JEE / NEET)',
    profileField2Placeholder: 'Attempt / Target Year',
    slotTypeLabels: {
      lecture: 'concept',
      lab: 'mock test',
      tutorial: 'PYQ / practice',
      break: 'break',
      exercise: 'revision',
      self_study: 'current affairs',
    },
  },
};

export function getRoleLabels(mode?: WorkspaceMode): RoleLabels {
  return ROLE_CONFIG[mode || 'college'];
}
