import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: number; // percentage change
  trendLabel?: string;
  variant?: 'default' | 'success' | 'error' | 'warning' | 'primary';
  className?: string;
}

const variantStyles = {
  default: {
    iconBg: 'bg-muted',
    iconColor: 'text-foreground',
    glowClass: '',
  },
  success: {
    iconBg: 'bg-success/10',
    iconColor: 'text-success',
    glowClass: 'glow-success',
  },
  error: {
    iconBg: 'bg-destructive/10',
    iconColor: 'text-destructive',
    glowClass: 'glow-destructive',
  },
  warning: {
    iconBg: 'bg-warning/10',
    iconColor: 'text-warning',
    glowClass: '',
  },
  primary: {
    iconBg: 'bg-primary/10',
    iconColor: 'text-primary',
    glowClass: 'glow-primary',
  },
};

export function KPICard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendLabel,
  variant = 'default',
  className,
}: KPICardProps) {
  const styles = variantStyles[variant];
  
  const TrendIcon = trend === undefined || trend === 0 
    ? Minus 
    : trend > 0 
      ? TrendingUp 
      : TrendingDown;
  
  const trendColor = trend === undefined || trend === 0
    ? 'text-muted-foreground'
    : trend > 0
      ? 'text-success'
      : 'text-destructive';

  return (
    <div className={cn('stat-card animate-fade-in', styles.glowClass, className)}>
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-3xl font-bold tracking-tight">{value}</p>
          {subtitle && (
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <div className={cn('rounded-lg p-3', styles.iconBg)}>
          <Icon className={cn('h-5 w-5', styles.iconColor)} />
        </div>
      </div>
      
      {trend !== undefined && (
        <div className="mt-4 flex items-center gap-2">
          <TrendIcon className={cn('h-4 w-4', trendColor)} />
          <span className={cn('text-sm font-medium', trendColor)}>
            {trend > 0 ? '+' : ''}{trend.toFixed(1)}%
          </span>
          {trendLabel && (
            <span className="text-sm text-muted-foreground">
              {trendLabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
