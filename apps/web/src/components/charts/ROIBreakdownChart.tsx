import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const data = [
  { name: 'Geo', value: 22 },
  { name: 'Category', value: 20 },
  { name: 'Audience', value: 20 },
  { name: 'Price', value: 18 },
  { name: 'Performance', value: 20 },
];

export const ROIBreakdownChart = () => (
  <div className="h-44">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical">
        <XAxis type="number" hide />
        <YAxis type="category" dataKey="name" width={80} stroke="#64748b" tickLine={false} axisLine={false} />
        <Tooltip
          contentStyle={{
            background: 'rgba(15, 23, 42, 0.9)',
            border: '1px solid rgba(148, 163, 184, 0.2)',
            borderRadius: 12,
          }}
        />
        <Bar dataKey="value" fill="#60a5fa" radius={[6, 6, 6, 6]} />
      </BarChart>
    </ResponsiveContainer>
  </div>
);
