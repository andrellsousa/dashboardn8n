import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
} from 'recharts';

interface WorkflowData {
  workflowId: string;
  workflowName: string;
  total: number;
  success: number;
  error: number;
}

interface WorkflowBarChartProps {
  data: WorkflowData[];
  title?: string;
  maxBars?: number;
}

export function WorkflowBarChart({ data, title, maxBars = 10 }: WorkflowBarChartProps) {
  const chartData = data.slice(0, maxBars).map(item => ({
    ...item,
    name: item.workflowName.length > 20 
      ? item.workflowName.substring(0, 20) + '...' 
      : item.workflowName,
    errorRate: item.total > 0 ? (item.error / item.total) * 100 : 0,
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-popover border border-border rounded-lg p-3 shadow-xl">
          <p className="text-sm font-medium text-foreground mb-2">
            {data.workflowName}
          </p>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Total:</span>
              <span className="font-medium">{data.total}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Sucesso:</span>
              <span className="font-medium text-success">{data.success}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Erro:</span>
              <span className="font-medium text-destructive">{data.error}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Taxa de erro:</span>
              <span className="font-medium">{data.errorRate.toFixed(1)}%</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  // Color based on error rate
  const getBarColor = (errorRate: number) => {
    if (errorRate > 20) return 'hsl(var(--destructive))';
    if (errorRate > 10) return 'hsl(var(--warning))';
    return 'hsl(var(--primary))';
  };

  return (
    <div className="glass-card rounded-xl p-6 animate-fade-in">
      {title && (
        <h3 className="text-lg font-semibold mb-4">{title}</h3>
      )}
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart 
            data={chartData} 
            layout="vertical"
            margin={{ top: 10, right: 30, left: 10, bottom: 0 }}
          >
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="hsl(var(--border))" 
              horizontal={false}
            />
            <XAxis 
              type="number"
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              type="category"
              dataKey="name"
              stroke="hsl(var(--muted-foreground))"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              width={150}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted) / 0.3)' }} />
            <Bar 
              dataKey="total" 
              radius={[0, 4, 4, 0]}
              maxBarSize={30}
            >
              {chartData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={getBarColor(entry.errorRate)}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
