import { Card, Skeleton, cn } from '@heroui/react';
import { LuArrowRight } from 'react-icons/lu';
import { Link } from 'react-router';

type DashboardCardProps = {
  title: string;
  description?: string;
  action?: { label: string; to: string } | null;
  loading?: boolean;
  className?: string;
  children: React.ReactNode;
};

const DashboardCard = ({
  title,
  description,
  action,
  loading,
  className,
  children,
}: DashboardCardProps) => (
  <Card className={cn('gap-4', className)}>
    <Card.Header className="flex-row items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-0.5">
        <Card.Title className="text-base font-semibold">{title}</Card.Title>
        {description && (
          <Card.Description className="text-muted text-sm">
            {description}
          </Card.Description>
        )}
      </div>
      {action && (
        <Link
          to={action.to}
          className="text-accent focus-visible:ring-focus inline-flex shrink-0 items-center gap-1 rounded text-sm font-medium hover:underline focus-visible:ring-2 focus-visible:outline-none"
        >
          {action.label}
          <LuArrowRight aria-hidden className="size-3.5" />
        </Link>
      )}
    </Card.Header>
    <Card.Content>
      {loading ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-10 w-full rounded-lg" />
          <Skeleton className="h-10 w-full rounded-lg" />
          <Skeleton className="h-10 w-4/5 rounded-lg" />
        </div>
      ) : (
        children
      )}
    </Card.Content>
  </Card>
);

export default DashboardCard;
