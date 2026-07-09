import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Thermometer, Droplets, Cpu } from 'lucide-react';
import createStompClient from '../wsClient';
import SensorCard from './SensorCard';
import RealtimeChart from './RealtimeChart';
import './dashboard.css';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { type: 'spring', stiffness: 300, damping: 24 }
  }
};

export default function Dashboard() {
  const [current, setCurrent] = useState({ temperature: 0, humidity: 0, deviceId: '' });
  const [history, setHistory] = useState([]);
  const wsRef = useRef(null);

  useEffect(() => {
    wsRef.current = createStompClient((data) => {
      // ensure createdAt is parseable in JS (truncate microseconds to milliseconds)
      const raw = data.createdAt;
      let ts = raw;
      if (typeof ts === 'string') {
        ts = ts.replace(/(\.\d{3})\d+/, '$1'); // trim extra fraction digits
      }

      const time = ts ? new Date(ts) : new Date();

      const point = {
        time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        temperature: Number(data.temperature).toFixed(1),
        humidity: Number(data.humidity).toFixed(1)
      };

      setCurrent({ 
        temperature: point.temperature, 
        humidity: point.humidity, 
        deviceId: data.deviceId || '' 
      });
      
      setHistory(prev => {
        const next = [...prev, point].slice(-60); // keep last 60 points
        return next;
      });
    });

    return () => {
      wsRef.current && wsRef.current.disconnect();
    };
  }, []);

  return (
    <div className="dashboard-root">
      <div className="dashboard-container">
        <motion.header 
          className="dash-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1>Weather Station</h1>
          <p className="sub">Realtime Environmental Telemetry</p>
          <div className="status-indicator">
            <motion.div 
              className="pulse-dot"
              animate={{ opacity: [1, 0.4, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            />
            Live Connection
          </div>
        </motion.header>

        <motion.section 
          className="dash-grid"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <div className="cards-container">
            <motion.div variants={itemVariants}>
              <SensorCard 
                label="Temperature" 
                value={current.temperature} 
                unit="°C"
                icon={Thermometer}
                color="#ff4757" 
              />
            </motion.div>
            <motion.div variants={itemVariants}>
              <SensorCard 
                label="Humidity" 
                value={current.humidity} 
                unit="%"
                icon={Droplets}
                color="#1e90ff" 
              />
            </motion.div>
            <motion.div variants={itemVariants}>
              <SensorCard 
                label="Device ID" 
                value={current.deviceId || '—'} 
                unit=""
                icon={Cpu}
                color="#9c88ff" 
              />
            </motion.div>
          </div>

          <motion.div className="glass-panel chart-area" variants={itemVariants}>
            <div className="chart-header">
              <span className="chart-title">Timeline</span>
            </div>
            <RealtimeChart data={history} />
          </motion.div>
        </motion.section>

        <motion.footer 
          className="dash-footer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          Last {history.length} points processed
        </motion.footer>
      </div>
    </div>
  );
}
