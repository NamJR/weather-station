import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <p style={{ color: '#fff', fontWeight: 'bold' }}>{label}</p>
        <p style={{ color: '#ff4757' }}>Temp: {payload[0].value}°C</p>
        <p style={{ color: '#1e90ff' }}>Humidity: {payload[1].value}%</p>
      </div>
    );
  }
  return null;
};

export default function RealtimeChart({ data }) {
  return (
    <div style={{ width: '100%', height: 420 }}>
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ff4757" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#ff4757" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorHum" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#1e90ff" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#1e90ff" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
          <XAxis 
            dataKey="time" 
            minTickGap={20} 
            stroke="rgba(255,255,255,0.4)" 
            tick={{ fill: 'rgba(255,255,255,0.4)' }} 
            tickLine={false}
            axisLine={false}
          />
          <YAxis 
            yAxisId="left" 
            domain={[dataMin => Math.max(0, Math.floor(dataMin) - 2), 'dataMax + 2']} 
            stroke="rgba(255,255,255,0.4)" 
            tick={{ fill: 'rgba(255,255,255,0.4)' }} 
            tickLine={false}
            axisLine={false}
          />
          <YAxis yAxisId="right" orientation="right" hide />
          <Tooltip content={<CustomTooltip />} />
          
          <Area 
            yAxisId="left" 
            type="monotone" 
            dataKey="temperature" 
            stroke="#ff4757" 
            strokeWidth={3}
            fillOpacity={1} 
            fill="url(#colorTemp)" 
          />
          <Area 
            yAxisId="left" 
            type="monotone" 
            dataKey="humidity" 
            stroke="#1e90ff" 
            strokeWidth={3}
            fillOpacity={1} 
            fill="url(#colorHum)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
