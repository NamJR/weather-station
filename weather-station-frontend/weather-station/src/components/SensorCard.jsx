import React from 'react';
import { motion } from 'framer-motion';

export default function SensorCard({ label, value, unit, icon: Icon, color }) {
  return (
    <motion.div 
      className="glass-panel sensor-card"
      whileHover={{ y: -5, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      <div className="sensor-icon-wrapper" style={{ color: color }}>
        <Icon size={24} />
      </div>
      <div className="sensor-info">
        <span className="sensor-label">{label}</span>
        <div className="sensor-value" style={{ color: color }}>
          {value}
          <span className="sensor-unit">{unit}</span>
        </div>
      </div>
      {/* Decorative gradient glow behind the card content */}
      <div 
        style={{
          position: 'absolute',
          top: '-50%',
          right: '-50%',
          width: '100%',
          height: '100%',
          background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
          opacity: 0.05,
          zIndex: 0,
          pointerEvents: 'none'
        }}
      />
    </motion.div>
  );
}
