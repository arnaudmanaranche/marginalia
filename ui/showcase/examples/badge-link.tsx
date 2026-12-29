import { badgeClass } from '../../src/components/ui/badgeStyles';

export default function BadgeLink() {
  return (
    <a href="#/components/badge" className={badgeClass({ tone: 'success' })}>Posted on GitLab</a>
  );
}
