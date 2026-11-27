import { Card } from '@/components/ui/Card';
import { careerAchievements } from '@/data/about';

export function AchievementList() {
  return (
    <ul role="list" className="grid gap-6 md:grid-cols-2">
      {careerAchievements.map((achievement) => (
        <li key={achievement.id}>
          <Card className="h-full">
            <h3 className="font-heading text-lg font-bold text-navy-900">{achievement.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted">{achievement.detail}</p>
          </Card>
        </li>
      ))}
    </ul>
  );
}
