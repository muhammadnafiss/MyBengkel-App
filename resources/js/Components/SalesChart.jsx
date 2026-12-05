import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { formatRupiah } from '../lib/format';

function formatAxisValue(val) {
    if (val === 0) return '0';
    if (val >= 1000000) return `${(val / 1000000).toFixed(val % 1000000 === 0 ? 0 : 1)}jt`;
    if (val >= 1000) return `${Math.round(val / 1000)}rb`;
    return String(val);
}

export default function SalesChart({ labels = [], data = [] }) {
    const chartData = labels.map((label, idx) => ({
        date: label,
        total: Number(data[idx] ?? 0),
    }));

    const hasPositiveData = chartData.some((d) => d.total > 0);

    return (
        <div className="h-56 w-full sm:h-64">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
                    <defs>
                        <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" strokeOpacity={0.25} />
                    <XAxis
                        dataKey="date"
                        interval="equidistantPreserveStart"
                        minTickGap={16}
                        padding={{ left: 14, right: 14 }}
                        tick={{ fontSize: 11, fill: '#64748b' }}
                        tickMargin={8}
                        axisLine={false}
                        tickLine={false}
                    />
                    <YAxis
                        width={46}
                        domain={hasPositiveData ? [0, 'auto'] : [0, 100000]}
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: '#64748b' }}
                        tickMargin={6}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={formatAxisValue}
                    />
                    <Tooltip
                        formatter={(value) => [formatRupiah(value), 'Pemasukan']}
                        contentStyle={{
                            borderRadius: '0.75rem',
                            borderColor: '#334155',
                            backgroundColor: '#0f172a',
                            color: '#f8fafc',
                            fontSize: '12px',
                        }}
                    />
                    <Area
                        type="monotone"
                        dataKey="total"
                        stroke="#2563eb"
                        strokeWidth={2.5}
                        dot={{ r: 3, fill: '#2563eb', strokeWidth: 0 }}
                        activeDot={{ r: 5, fill: '#2563eb', stroke: '#ffffff', strokeWidth: 2 }}
                        fill="url(#salesFill)"
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}
