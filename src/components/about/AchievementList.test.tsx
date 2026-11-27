import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { careerAchievements } from '@/data/about';
import { AchievementList } from './AchievementList';

describe('AchievementList', () => {
  it('renders the career achievements with their details', () => {
    render(<AchievementList />);

    for (const achievement of careerAchievements) {
      expect(screen.getByText(achievement.title)).toBeInTheDocument();
      expect(screen.getByText(achievement.detail)).toBeInTheDocument();
    }
  });
});
