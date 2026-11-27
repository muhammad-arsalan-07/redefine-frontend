import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { AboutExperience } from '@/types/about';
import { ExperienceCard } from './ExperienceCard';

const ocmExperience: AboutExperience = {
  id: 'ocm-reckitt',
  title: 'Organizational Change Management (OCM) Training Specialist',
  organization: 'Reckitt',
  scope: 'Drove end-to-end training readiness for high-stakes global SAP implementations.',
  ocm: true,
};

const professionalExperience: AboutExperience = {
  id: 'corporate-training-pstd',
  title: 'Corporate Training',
  organization: 'Pakistan Society for Training and Development (PSTD)',
  scope: 'Managed corporate open-enrollment programs and designed commercial training pipelines.',
  ocm: false,
};

describe('ExperienceCard', () => {
  it('renders the experience title, organization and scope', () => {
    render(<ExperienceCard experience={ocmExperience} />);

    expect(
      screen.getByRole('heading', { level: 3, name: ocmExperience.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(ocmExperience.organization)).toBeInTheDocument();
    expect(screen.getByText(ocmExperience.scope)).toBeInTheDocument();
  });

  it('flags organizational change management experiences with a badge', () => {
    render(<ExperienceCard experience={ocmExperience} />);

    expect(screen.getByText('Organizational Change Management')).toBeInTheDocument();
  });

  it('does not flag other professional experiences', () => {
    render(<ExperienceCard experience={professionalExperience} />);

    expect(screen.queryByText('Organizational Change Management')).not.toBeInTheDocument();
  });
});
