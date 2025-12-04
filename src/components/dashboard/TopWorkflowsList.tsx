import { cn } from '@/lib/utils';
import { TrendingUp, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface WorkflowStat {
  workflowId: string;
  workflowName: string;
  total: number;
  success: number;
  error: number;
  avgDuration: number;
}

interface TopWorkflowsListProps {
  title: string;
  workflows: WorkflowStat[];
  variant: 'volume' | 'errors';
}

export function TopWorkflowsList({ title, workflows, variant }: TopWorkflowsListProps) {
  const navigate = useNavigate();
  
  const Icon = variant === 'volume' ? TrendingUp : AlertTriangle;
  const iconColor = variant === 'volume' ? 'text-primary' : 'text-destructive';
  
  if (workflows.length === 0) {
    return (
      <div className="glass-card rounded-xl p-6 animate-fade-in">
        <div className="flex items-center gap-2 mb-4">
          <Icon className={cn('h-5 w-5', iconColor)} />
          <h3 className="text-lg font-semibold">{title}</h3>
        </div>
        <p className="text-sm text-muted-foreground">Nenhum dado disponível</p>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-xl p-6 animate-fade-in">
      <div className="flex items-center gap-2 mb-4">
        <Icon className={cn('h-5 w-5', iconColor)} />
        <h3 className="text-lg font-semibold">{title}</h3>
      </div>
      
      <div className="space-y-3">
        {workflows.map((workflow, index) => {
          const successRate = workflow.total > 0 
            ? ((workflow.success / workflow.total) * 100).toFixed(1) 
            : '0';
          
          return (
            <button
              key={workflow.workflowId}
              className="w-full text-left p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
              onClick={() => navigate(`/workflow/${workflow.workflowId}`)}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <span className={cn(
                    'flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold',
                    index === 0 && 'bg-primary/20 text-primary',
                    index === 1 && 'bg-muted text-muted-foreground',
                    index === 2 && 'bg-muted text-muted-foreground',
                  )}>
                    {index + 1}
                  </span>
                  <span className="font-medium truncate">{workflow.workflowName}</span>
                </div>
                <div className="text-right shrink-0">
                  {variant === 'volume' ? (
                    <span className="font-bold">{workflow.total}</span>
                  ) : (
                    <span className="font-bold text-destructive">{workflow.error}</span>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-4 mt-2 ml-9 text-sm text-muted-foreground">
                <span className="text-success">{workflow.success} ✓</span>
                <span className="text-destructive">{workflow.error} ✗</span>
                <span>{successRate}% sucesso</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
