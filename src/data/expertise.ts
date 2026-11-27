import type { ExpertiseItem } from '@/types/content';

/**
 * Core areas of expertise — the four DOCX items in blueprint section 2.1.
 * Text is faithful to the DOCX; no additional claims are added.
 */
export const expertise: ExpertiseItem[] = [
  {
    id: 'organizational-change-management',
    title: 'Organizational Change Management (OCM)',
    description:
      'Strategy design, impact analysis and training readiness for ERP (SAP) rollouts and digital transformations.',
    icon: 'RefreshCcw',
  },
  {
    id: 'corporate-training-capability',
    title: 'Corporate Training & Capability Building',
    description: 'Custom soft skills, client service excellence and leadership development.',
    icon: 'GraduationCap',
  },
  {
    id: 'ld-project-management',
    title: 'L&D Project Management',
    description:
      'End-to-end delivery from Training Need Analysis (TNA) to post-execution evaluation.',
    icon: 'ClipboardList',
  },
  {
    id: 'people-engagement-culture',
    title: 'People Engagement & Culture',
    description:
      'Modern, bite-sized engagement strategies that reduce workplace friction and improve team adaptability.',
    icon: 'Users',
  },
];
