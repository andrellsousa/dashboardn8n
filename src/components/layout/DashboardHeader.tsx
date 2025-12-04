import { Button } from '@/components/ui/button';
import { Activity, Settings, RefreshCw, Workflow } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface DashboardHeaderProps {
  onRefresh?: () => void;
  isLoading?: boolean;
}

export function DashboardHeader({ onRefresh, isLoading }: DashboardHeaderProps) {
  const location = useLocation();
  
  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo & Title */}
          <Link to="/" className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10 glow-primary">
              <Activity className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold gradient-text">n8n Monitor</h1>
              <p className="text-xs text-muted-foreground">Dashboard de Monitoramento</p>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="flex items-center gap-2">
            <Link to="/">
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  'gap-2',
                  location.pathname === '/' && 'bg-secondary'
                )}
              >
                <Activity className="h-4 w-4" />
                Visão Geral
              </Button>
            </Link>
            <Link to="/workflows">
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  'gap-2',
                  location.pathname === '/workflows' && 'bg-secondary'
                )}
              >
                <Workflow className="h-4 w-4" />
                Workflows
              </Button>
            </Link>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {onRefresh && (
              <Button
                variant="outline"
                size="sm"
                onClick={onRefresh}
                disabled={isLoading}
                className="gap-2"
              >
                <RefreshCw className={cn('h-4 w-4', isLoading && 'animate-spin')} />
                Atualizar
              </Button>
            )}
            <Button variant="ghost" size="icon">
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
