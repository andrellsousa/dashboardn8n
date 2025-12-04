import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { DashboardHeader } from '@/components/layout/DashboardHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  Power, 
  PowerOff, 
  Search, 
  ExternalLink,
  Activity,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { useDashboardData } from '@/hooks/use-dashboard-data';
import { cn } from '@/lib/utils';

const WorkflowsList = () => {
  const { workflows, workflowStats, isLoading } = useDashboardData();
  const [searchQuery, setSearchQuery] = useState('');

  // Merge workflow data with stats
  const workflowsWithStats = useMemo(() => {
    return workflows.map(workflow => {
      const stats = workflowStats.find(s => s.workflowId === workflow.id);
      return {
        ...workflow,
        total: stats?.total || 0,
        success: stats?.success || 0,
        error: stats?.error || 0,
        successRate: stats ? ((stats.success / stats.total) * 100) : 0,
      };
    });
  }, [workflows, workflowStats]);

  // Filter by search
  const filteredWorkflows = useMemo(() => {
    if (!searchQuery) return workflowsWithStats;
    const query = searchQuery.toLowerCase();
    return workflowsWithStats.filter(
      w => w.name.toLowerCase().includes(query) || w.id.toLowerCase().includes(query)
    );
  }, [workflowsWithStats, searchQuery]);

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader isLoading={isLoading} />
      
      <main className="container mx-auto px-6 py-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Workflows</h1>
            <p className="text-muted-foreground">
              {workflows.length} workflows cadastrados
            </p>
          </div>
          
          {/* Search */}
          <div className="relative w-full sm:w-[300px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar workflow..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-secondary border-border"
            />
          </div>
        </div>

        {/* Workflows Table */}
        <div className="glass-card rounded-xl overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">Nome</TableHead>
                <TableHead className="text-muted-foreground">ID</TableHead>
                <TableHead className="text-muted-foreground">Status</TableHead>
                <TableHead className="text-muted-foreground text-center">Execuções</TableHead>
                <TableHead className="text-muted-foreground text-center">Sucesso</TableHead>
                <TableHead className="text-muted-foreground text-center">Erro</TableHead>
                <TableHead className="text-muted-foreground text-center">Taxa</TableHead>
                <TableHead className="text-muted-foreground"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredWorkflows.map((workflow) => (
                <TableRow 
                  key={workflow.id}
                  className="border-border hover:bg-secondary/50"
                >
                  <TableCell className="font-medium">
                    <Link 
                      to={`/workflow/${workflow.id}`}
                      className="hover:text-primary transition-colors"
                    >
                      {workflow.name}
                    </Link>
                  </TableCell>
                  <TableCell className="font-mono text-sm text-muted-foreground">
                    {workflow.id}
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant="outline" 
                      className={workflow.active 
                        ? 'bg-success/10 text-success border-success/20' 
                        : 'bg-muted text-muted-foreground'
                      }
                    >
                      {workflow.active ? (
                        <>
                          <Power className="h-3 w-3 mr-1" />
                          Ativo
                        </>
                      ) : (
                        <>
                          <PowerOff className="h-3 w-3 mr-1" />
                          Inativo
                        </>
                      )}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Activity className="h-4 w-4 text-primary" />
                      <span className="font-medium">{workflow.total}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-1">
                      <CheckCircle2 className="h-4 w-4 text-success" />
                      <span className="font-medium text-success">{workflow.success}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-1">
                      <XCircle className="h-4 w-4 text-destructive" />
                      <span className="font-medium text-destructive">{workflow.error}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <span className={cn(
                      'font-medium',
                      workflow.successRate >= 90 && 'text-success',
                      workflow.successRate >= 70 && workflow.successRate < 90 && 'text-warning',
                      workflow.successRate < 70 && 'text-destructive',
                    )}>
                      {workflow.total > 0 ? `${workflow.successRate.toFixed(0)}%` : '-'}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Link to={`/workflow/${workflow.id}`}>
                      <Button variant="ghost" size="sm">
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          
          {filteredWorkflows.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Nenhum workflow encontrado</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default WorkflowsList;
