import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { aboutPhilosophy } from '@/data/about';
import { PhilosophyCallout } from './PhilosophyCallout';

describe('PhilosophyCallout', () => {
  it('renders the professional philosophy quote', () => {
    const { container } = render(<PhilosophyCallout />);

    expect(container.textContent).toContain(aboutPhilosophy.quote);
  });
});
