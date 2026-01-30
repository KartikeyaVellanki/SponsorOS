import { Line, ResponsiveContainer, Tooltip, XAxis, YAxis, Area, AreaChart } from 'recharts';

const sampleData = [
  { name: 'Week 1', value: 1.2, lower: 0.9, upper: 1.4 },
  { name: 'Week 2', value: 1.4, lower: 1.1, upper: 1.6 },
  { name: 'Week 3', value: 1.6, lower: 1.3, upper: 1.9 },
  { name: 'Week 4', value: 1.8, lower: 1.4, upper: 2.1 },
  { name: 'Week 5', value: 2.0, lower: 1.6, upper: 2.3 },
];

export const ROILineChart = () => (
  <div className="h-48">
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={sampleData}>
        <XAxis dataKey="name" stroke="#64748b" tickLine={false} axisLine={false} />
        <YAxis stroke="#64748b" tickLine={false} axisLine={false} />
        <Tooltip
          contentStyle={{
            background: 'rgba(15, 23, 42, 0.9)',
            border: '1px solid rgba(148, 163, 184, 0.2)',
            borderRadius: 12,
          }}
        />
        <Area type="monotone" dataKey="upper" stroke="transparent" fill="rgba(94,234,212,0.08)" />
        <Area type="monotone" dataKey="lower" stroke="transparent" fill="rgba(94,234,212,0.04)" />
        <Line type="monotone" dataKey="value" stroke="#5eead4" strokeWidth={2} dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  </div>
);
