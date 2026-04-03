import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function EarningsChart({ data }: { data: { name: string; total: number }[] }) {
  return (
    <div className="glass-card p-5 h-full flex flex-col">
      <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">Weekly Earnings</h3>
      <div className="flex-1 w-full relative min-h-[200px]">
        {data.every(d => d.total === 0) ? (
           <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">No earnings this week</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
              <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `₹${value}`}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-background border border-border p-2 rounded-lg shadow-sm">
                        <p className="text-sm font-medium">₹{payload[0].value}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Line type="monotone" dataKey="total" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4, fill: "#8b5cf6" }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
