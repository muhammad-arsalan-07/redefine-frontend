import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HoneypotField } from './HoneypotField';

describe('HoneypotField', () => {
  it('renders a hidden field that is skipped by the tab order', () => {
    const { container } = render(<HoneypotField />);

    const input = container.querySelector('input[name="website"]');

    expect(input).not.toBeNull();
    expect(input).toHaveAttribute('tabindex', '-1');
    expect(input).toHaveAttribute('autocomplete', 'off');
    expect(input?.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('is not exposed as an accessible field', () => {
    render(<HoneypotField />);

    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });
});
