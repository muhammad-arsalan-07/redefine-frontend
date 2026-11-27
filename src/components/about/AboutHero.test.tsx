import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

interface HeroPhoto {
  src: string;
  alt: string;
  isPlaceholder?: boolean;
}

const state = vi.hoisted(() => ({
  photo: {
    src: '/images/trainers/mehnaz-majeed.webp',
    alt: 'Mehnaz Majeed',
    isPlaceholder: true,
  } as HeroPhoto,
  showPlaceholders: false,
}));

vi.mock('@/lib/placeholders', () => ({
  showPlaceholders: () => state.showPlaceholders,
}));

vi.mock('@/data/about', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/data/about')>();
  return {
    ...actual,
    aboutHero: {
      ...actual.aboutHero,
      get photo() {
        return state.photo;
      },
    },
  };
});

import { AboutHero } from './AboutHero';

async function renderHero(photo: HeroPhoto, showPlaceholders = false) {
  state.photo = photo;
  state.showPlaceholders = showPlaceholders;

  const actual = await vi.importActual<typeof import('@/data/about')>('@/data/about');
  const result = render(<AboutHero />);
  return { ...result, aboutHero: actual.aboutHero };
}

const placeholderPhoto = (): HeroPhoto => ({
  src: '/images/trainers/mehnaz-majeed.webp',
  alt: 'Mehnaz Majeed',
  isPlaceholder: true,
});

beforeEach(() => {
  state.photo = placeholderPhoto();
  state.showPlaceholders = false;
});

describe('AboutHero', () => {
  it('renders the exact DOCX hero copy as the single h1', async () => {
    const { aboutHero } = await renderHero(placeholderPhoto());

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(
      screen.getByRole('heading', { level: 1, name: aboutHero.statement }),
    ).toBeInTheDocument();
    expect(screen.getByText(aboutHero.lead)).toBeInTheDocument();
    expect(screen.getByText(aboutHero.eyebrow)).toBeInTheDocument();
  });

  it('renders the name and role inside a figure figcaption', async () => {
    const { container, aboutHero } = await renderHero(placeholderPhoto());

    const figure = container.querySelector('figure');
    expect(figure).not.toBeNull();
    const caption = screen.getByText(aboutHero.name).closest('figcaption');
    expect(caption).not.toBeNull();
    expect(caption).toContainElement(screen.getByText(aboutHero.role));
  });

  it('uses the CSS avatar frame in placeholder state and hides placeholder wording by default', async () => {
    const { container } = await renderHero(placeholderPhoto());

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(container.querySelector('figure svg[aria-hidden="true"]')).not.toBeNull();
    expect(screen.queryByText(/placeholder/i)).not.toBeInTheDocument();
  });

  it('shows the PLACEHOLDER badge only when placeholder rendering is enabled', async () => {
    await renderHero(placeholderPhoto(), true);

    expect(screen.getByText(/placeholder/i)).toBeInTheDocument();
  });

  it('renders a real photo with meaningful alt text when the placeholder flag is false', async () => {
    const { container } = await renderHero({
      src: '/images/trainers/real-mehnaz-majeed.webp',
      alt: 'Mehnaz Majeed',
      isPlaceholder: false,
    });

    const image = screen.getByRole('img', { name: 'Mehnaz Majeed' });
    expect(image).toHaveAttribute('src', expect.stringContaining('real-mehnaz-majeed.webp'));
    expect(container.querySelector('figure svg[aria-hidden="true"]')).toBeNull();
    expect(screen.queryByText(/placeholder/i)).not.toBeInTheDocument();
  });
});
