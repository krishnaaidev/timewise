import { WorkspaceMode } from '../types/auth';
import { SlotType } from '../types/timetable';

export interface RoleLabels {
  entitySingular: string;
  entityPlural: string;
  entityPlaceholder: string;
  codePlaceholder: string;
  slotTitleAdd: string;
  slotTitleEdit: string;
  slotFallbackName: string;
  roomLabel: string;
  buildingLabel: string;
  slotTypeLabels: Record<SlotType, string>;
}

const ROLE_CONFIG: Record<WorkspaceMode, RoleLabels> = {
  college: {
    entitySingular: 'Subject',
    entityPlural: 'Subjects',
    entityPlaceholder: 'e.g. Operating Systems',
    codePlaceholder: 'e.g. OS',
    slotTitleAdd: 'Add Recurring Slot',
    slotTitleEdit: 'Edit Recurring Slot',
    slotFallbackName: 'Academic Slot',
    roomLabel: 'Room / Lab',
    buildingLabel: 'Building',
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
    entitySingular: 'Subject',
    entityPlural: 'Subjects',
    entityPlaceholder: 'e.g. Mathematics',
    codePlaceholder: 'e.g. MATH',
    slotTitleAdd: 'Add Class Period',
    slotTitleEdit: 'Edit Class Period',
    slotFallbackName: 'Class Period',
    roomLabel: 'Classroom',
    buildingLabel: 'Block / Wing',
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
    entitySingular: 'Project',
    entityPlural: 'Projects',
    entityPlaceholder: 'e.g. Q4 Product Launch',
    codePlaceholder: 'e.g. Q4',
    slotTitleAdd: 'Add Work / Meeting Slot',
    slotTitleEdit: 'Edit Work / Meeting Slot',
    slotFallbackName: 'Work Session',
    roomLabel: 'Meeting Room / Link',
    buildingLabel: 'Office / Team',
    slotTypeLabels: {
      lecture: 'meeting',
      lab: 'deep work',
      tutorial: 'review',
      break: 'break',
      exercise: 'standup',
      self_study: 'focus block',
    },
  },
};

export function getRoleLabels(mode?: WorkspaceMode): RoleLabels {
  return ROLE_CONFIG[mode || 'college'];
}
