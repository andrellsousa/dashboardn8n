import { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  ChevronLeft, 
  ChevronRight, 
  RefreshCw, 
  Clock, 
  AlertCircle,
  CheckCircle2,
  Loader2,
  Timer,
  ExternalLink,
} from 'lucide-react';
import { ExecutionWithMetrics } from '@/types/n8n';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

interface ExecutionsTableProps {
  executions: ExecutionWithMetrics[];
  title?: string;
  pageSize?: number;
}

const statusConfig: Record<string, { icon: any; label: string; className: string }> = {
  success: {
    icon: CheckCircle2,
    label: 'Sucesso',
    className: 'bg-success/10 text-success border-success/20',
  },
  error: {
    icon: AlertCircle,
    label: 'Erro',
    className: 'bg-destructive/10 text-destructive border-destructive/20',
  },
  running: {
    icon: Loader2,
    label: 'Executando',
    className: 'bg-primary/10 text-primary border-primary/20',
  },
  waiting: {
    icon: Timer,
    label: 'Aguardando',
    className: 'bg-warning/10 text-warning border-warning/20',
  },
  unknown: {
    icon: Clock,
    label: 'Desconhecido',
    className: 'bg-muted text-muted-foreground border-border',
  },
};

function formatDuration(ms: number | null): string {
  if (ms === null) return '-';
  
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  if (ms < 3600000) return `${Math.floor(ms / 60000)}m ${Math.floor((ms % 60000) / 1000)}s`;
  return `${Math.floor(ms / 3600000)}h ${Math.floor((ms % 3600000) / 60000)}m`;
}

export function ExecutionsTable({ 
  executions, 
  title,
  pageSize = 10,
}: ExecutionsTableProps) {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedExecution, setSelectedExecution] = useState<ExecutionWithMetrics | null>(null);

  const totalPages = Math.ceil(executions.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedExecutions = executions.slice(startIndex, startIndex + pageSize);

  const StatusBadge = ({ status }: { status: string }) => {
    const config = statusConfig[status] || statusConfig.unknown;
    const Icon = config.icon;
    
    return (
      <Badge variant="outline" className={cn('gap-1', config.className)}>
        <Icon className={cn('h-3 w-3', status === 'running' && 'animate-spin')} />
        {config.label}
      </Badge>
    );
  };

  return (
    <div className="glass-card rounded-xl animate-fade-in">
      {title && (
        <div className="p-6 pb-0">
          <h3 className="text-lg font-semibold">{title}</h3>
        </div>
      )}
      
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground">Data/Hora</TableHead>
              <TableHead className="text-muted-foreground">Workflow</TableHead>
              <TableHead className="text-muted-foreground">Status</TableHead>
              <TableHead className="text-muted-foreground">Duração</TableHead>
              <TableHead className="text-muted-foreground">Retry</TableHead>
              <TableHead className="text-muted-foreground">Erro</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedExecutions.map((execution) => (
              <TableRow 
                key={execution.id}
                className="border-border cursor-pointer hover:bg-secondary/50 transition-colors"
                onClick={() => setSelectedExecution(execution)}
              >
                <TableCell className="font-mono text-sm">
                  {format(new Date(execution.startedAt), 'dd/MM/yy HH:mm:ss', { locale: ptBR })}
                </TableCell>
                <TableCell>
                  <button
                    className="text-primary hover:underline text-left"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/workflow/${execution.workflowId}`);
                    }}
                  >
                    {execution.workflowName}
                  </button>
                </TableCell>
                <TableCell>
                  <StatusBadge status={execution.status} />
                </TableCell>
                <TableCell className="font-mono text-sm">
                  {formatDuration(execution.duration)}
                </TableCell>
                <TableCell>
                  {execution.isRetry && (
                    <Badge variant="outline" className="gap-1 bg-primary/10 text-primary border-primary/20">
                      <RefreshCw className="h-3 w-3" />
                      Retry
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="max-w-[200px]">
                  {execution.errorMessage && (
                    <span className="text-sm text-destructive truncate block">
                      {execution.errorMessage}
                    </span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-6 py-4 border-t border-border">
          <p className="text-sm text-muted-foreground">
            Mostrando {startIndex + 1}-{Math.min(startIndex + pageSize, executions.length)} de {executions.length}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => p - 1)}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm text-muted-foreground">
              {currentPage} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => p + 1)}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Execution Detail Modal */}
      <Dialog open={!!selectedExecution} onOpenChange={() => setSelectedExecution(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              Detalhes da Execução
              <span className="font-mono text-sm text-muted-foreground">
                {selectedExecution?.id}
              </span>
            </DialogTitle>
          </DialogHeader>
          
          {selectedExecution && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Workflow</p>
                  <p className="font-medium">{selectedExecution.workflowName}</p>
                  <p className="text-xs text-muted-foreground font-mono">{selectedExecution.workflowId}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <StatusBadge status={selectedExecution.status} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Início</p>
                  <p className="font-mono text-sm">
                    {format(new Date(selectedExecution.startedAt), 'dd/MM/yyyy HH:mm:ss', { locale: ptBR })}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Término</p>
                  <p className="font-mono text-sm">
                    {selectedExecution.finishedAt 
                      ? format(new Date(selectedExecution.finishedAt), 'dd/MM/yyyy HH:mm:ss', { locale: ptBR })
                      : '-'
                    }
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Duração</p>
                  <p className="font-mono text-sm">{formatDuration(selectedExecution.duration)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Modo</p>
                  <p className="font-medium capitalize">{selectedExecution.mode}</p>
                </div>
              </div>
              
              {selectedExecution.isRetry && (
                <div className="p-3 bg-primary/10 rounded-lg border border-primary/20">
                  <div className="flex items-center gap-2">
                    <RefreshCw className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium">Esta execução é uma re-tentativa</span>
                  </div>
                  {selectedExecution.retryOf && (
                    <p className="text-sm text-muted-foreground mt-1">
                      Retry de: <span className="font-mono">{selectedExecution.retryOf}</span>
                    </p>
                  )}
                </div>
              )}
              
              {selectedExecution.errorMessage && (
                <div className="p-3 bg-destructive/10 rounded-lg border border-destructive/20">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="h-4 w-4 text-destructive" />
                    <span className="text-sm font-medium text-destructive">Mensagem de Erro</span>
                  </div>
                  <p className="text-sm font-mono break-all">{selectedExecution.errorMessage}</p>
                </div>
              )}

              <div className="flex justify-end">
                <Button
                  variant="outline"
                  onClick={() => navigate(`/workflow/${selectedExecution.workflowId}`)}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Ver Workflow
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
