/** About-page experience entry — DOCX facts only, no career dates (M-09). */
export interface AboutExperience {
  id: string;
  title: string;
  organization: string;
  scope: string;
  /** True when the entry describes Organizational Change Management (OCM) work. */
  ocm: boolean;
}

/** Career achievement — e.g. the PSTD Outstanding Performance Certificate. */
export interface AboutAchievement {
  id: string;
  title: string;
  detail: string;
}

/** Professional philosophy callout — suggested wording pending owner confirmation (Q-05). */
export interface AboutPhilosophy {
  quote: string;
}

/** Why work with RE-DEFINE point — derived only from DOCX facts. */
export interface WhyWorkWith {
  id: string;
  title: string;
  description: string;
}
