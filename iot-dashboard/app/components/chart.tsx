"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend
} from "recharts";

interface SensorData {
  time: string;
  temperature: number;
}

interface ChartComponentProps {
  data: SensorData[];
}

export default function ChartComponent({ data }: ChartComponentProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="colorTemperature" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.5} />
            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} opacity={0.5} />
        <XAxis 
          dataKey="time" 
          tick={{ fill: '#94a3b8', fontSize: 11 }} 
          axisLine={{ stroke: '#334155' }}
          tickLine={false}
          interval={11}
          angle={-30}
          textAnchor="end"
          height={45}
          tickFormatter={(label) => {
            try {
              return new Date(label).toLocaleTimeString([], { 
                hour: '2-digit', 
                minute: '2-digit',
                second: '2-digit'
              });
            } catch (e) {
              return "";
            }
          }}
        />
        <YAxis 
          stroke="#94a3b8" 
          tick={{ fill: '#94a3b8', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(value) => `${value}°`}
        />
        <Tooltip 
          contentStyle={{ 
            backgroundColor: "rgba(15, 23, 42, 0.9)", 
            backdropFilter: "blur(12px)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            borderRadius: "12px",
            boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5)",
            color: "#f8fafc"
          }}
          itemStyle={{ color: "#c4b5fd", fontWeight: 600 }}
          labelFormatter={(label) => {
            try {
              return new Date(label).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            } catch (e) {
              return "";
            }
          }}
        />
        <Legend wrapperStyle={{ paddingTop: "20px" }} />
        <Area
          type="monotone"
          dataKey="temperature"
          stroke="#8b5cf6"
          strokeWidth={3}
          fillOpacity={1}
          fill="url(#colorTemperature)"
          isAnimationActive={false}
          dot={{ r: 4, fill: '#c4b5fd', stroke: '#4c1d95', strokeWidth: 2 }}
          activeDot={{ r: 6, fill: '#c4b5fd', stroke: '#4c1d95', strokeWidth: 2 }}
          name="Temperature (°C)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
