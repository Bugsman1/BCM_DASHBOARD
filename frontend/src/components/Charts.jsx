import React, { useMemo, useEffect } from "react";
import { Statistic, Row, Col, Typography } from "antd";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import dayjs from "dayjs";
import { TYPE_LABEL_FR } from "../data/mockTransactions";

const { Text } = Typography;
const COLORS = ["#2ecc71", "#3498db", "#f1c40f", "#e74c3c", "#9b59b6", "#1abc9c"];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        backgroundColor: 'white',
        border: '1px solid #ccc',
        borderRadius: '4px',
        padding: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <p style={{ margin: '0 0 4px 0', fontWeight: 'bold' }}>{label}</p>
        <p style={{ margin: '0', color: '#666' }}>
          {payload[0].name}: {payload[0].value}
        </p>
      </div>
    );
  }
  return null;
};

export default function Charts({ data, chartType = "dashboard" }) {
  // Memoize the processed data to prevent unnecessary recalculations
  const { byDay, byType, byHour, volumeStats, performanceStats } = useMemo(() => {
    if (!data || !Array.isArray(data) || data.length === 0) {
      return { byDay: [], byType: [], byHour: [], volumeStats: {}, performanceStats: {} };
    }

    // Process byDay data (last 5 months)
    const dayMap = new Map();
    data.forEach((t) => {
      const dateField = t.transaction_date || t.date;
      if (dateField) {
        try {
          const parsedDate = dayjs(dateField);
          const key = parsedDate.format("MMM");
          dayMap.set(key, (dayMap.get(key) || 0) + 1);
        } catch (error) {
          console.warn('Invalid date format:', dateField);
        }
      }
    });
    
    // Get last 5 months
    const months = [];
    for (let i = 4; i >= 0; i--) {
      const month = dayjs().subtract(i, 'month').format("MMM");
      months.push({ month, count: dayMap.get(month) || 0 });
    }

    // Process byHour data (8h to 20h)
    const hourMap = new Map();
    data.forEach((t) => {
      const dateField = t.transaction_date || t.date;
      if (dateField) {
        try {
          const parsedDate = dayjs(dateField);
          const hour = parsedDate.hour();
          if (hour >= 8 && hour <= 20) {
            const key = `${hour}h`;
            hourMap.set(key, (hourMap.get(key) || 0) + 1);
          }
        } catch (error) {
          console.warn('Invalid hour format:', dateField);
        }
      }
    });
    
    // Get hours 8h to 20h
    const hours = [];
    for (let h = 8; h <= 20; h += 2) {
      const hourKey = `${h}h`;
      hours.push({ hour: hourKey, count: hourMap.get(hourKey) || 0 });
    }

    // Process byType data
    const typeMap = new Map();
    data.forEach((t) => {
      const typeField = t.transaction_type || t.type;
      if (typeField) {
        const normalizedType = typeField.toUpperCase();
        typeMap.set(normalizedType, (typeMap.get(normalizedType) || 0) + 1);
      }
    });
    
    const byTypeResult = Array.from(typeMap.entries()).map(([name, value]) => ({ 
      name: TYPE_LABEL_FR[name] || TYPE_LABEL_FR[name.toLowerCase()] || name, 
      value,
      originalName: name 
    }));

    // Calculate volume stats
    const amounts = data.map(t => parseFloat(t.amount) || 0).filter(amt => amt > 0);
    const totalVolume = amounts.reduce((sum, amt) => sum + amt, 0);
    const avgVolume = amounts.length > 0 ? totalVolume / amounts.length : 0;
    const maxVolume = amounts.length > 0 ? Math.max(...amounts) : 0;

    // Calculate performance stats - SIMPLE WORKING VERSION
    const completedCount = data.filter(t => 
      t.status === 'COMPLETED' || t.status === 'completed'
    ).length;
    const successRate = data.length > 0 ? Math.round((completedCount / data.length) * 100) : 0;
    
    // Calculate Tx/Hour based on recent transactions (last hour)
    const now = dayjs();
    const oneHourAgo = now.subtract(1, 'hour');
    const recentTransactions = data.filter(t => {
      const txDate = dayjs(t.transaction_date || t.date);
      return txDate.isAfter(oneHourAgo);
    });
    const txPerHour = recentTransactions.length;
    
    // Calculate average amount
    const averageAmount = amounts.length > 0 ? totalVolume / amounts.length : 0;

    return { 
      byDay: months, 
      byType: byTypeResult, 
      byHour: hours,
      volumeStats: { totalVolume, avgVolume, maxVolume },
      performanceStats: { 
        successRate, 
        txPerHour, 
        averageAmount: Math.round(averageAmount * 100) / 100, 
        total: data.length 
      }
    };
  }, [data]);

  // Debug logging
  useEffect(() => {
    if (data && Array.isArray(data)) {
      console.log('🔄 Charts: Data updated, length:', data.length);
      console.log('🔄 Charts: byDay data:', byDay);
      console.log('🔄 Charts: byHour data:', byHour);
      console.log('🔄 Charts: byType data:', byType);
      console.log('🔄 Charts: performanceStats:', performanceStats);
    }
  }, [data, byDay, byHour, byType, performanceStats]);

  // If no data, show empty state
  if (!data || !Array.isArray(data) || data.length === 0) {
    return (
      <div style={{ 
        textAlign: 'center', 
        padding: '40px 20px',
        color: '#666'
      }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>📊</div>
        <div style={{ fontSize: '18px', marginBottom: '8px' }}>Dashboard Vide</div>
        <div style={{ fontSize: '14px' }}>Aucune donnée à afficher pour le moment</div>
      </div>
    );
  }

  // If chartType is "pie", show only the pie chart (for Analyses section)
  if (chartType === "pie") {
    return (
      <div style={{ width: "100%", height: 450 }}>
        <ResponsiveContainer width="100%" height={450}>
          <PieChart>
            <Pie
              data={byType}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={150}
              fill="#8884d8"
              dataKey="value"
            >
              {byType.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Legend />
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    );
  }

  // Dashboard layout - show monthly trends and hourly performance
  if (chartType === "monthly") {
    return (
      <div style={{ width: "100%", height: 300 }}>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={byDay} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="month" 
              tick={{ fontSize: 12 }}
            />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
            <Bar 
              dataKey="count" 
              fill="#2ecc71" 
              radius={[4, 4, 0, 0]}
              maxBarSize={50}
            />
          </BarChart>
        </ResponsiveContainer>
        <div style={{ textAlign: 'center', marginTop: '8px' }}>
          <Text style={{ color: '#666', fontSize: '14px' }}>Croissance des transactions</Text>
        </div>
      </div>
    );
  }

  // Dashboard layout - show hourly performance
  if (chartType === "hourly") {
    return (
      <div style={{ width: "100%", height: 300 }}>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={byHour} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="hour" 
              tick={{ fontSize: 12 }}
            />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
            <Bar 
              dataKey="count" 
              fill={(entry, index) => index % 2 === 0 ? "#2ecc71" : "#f1c40f"}
              radius={[4, 4, 0, 0]}
              maxBarSize={50}
            />
          </BarChart>
        </ResponsiveContainer>
        <div style={{ textAlign: 'center', marginTop: '8px' }}>
          <Text style={{ color: '#666', fontSize: '14px' }}>Activité horaire</Text>
        </div>
      </div>
    );
  }

  // Dashboard layout - show volume analysis
  if (chartType === "volume") {
    return (
      <div style={{ width: "100%", height: 300, padding: '20px' }}>
        <Row gutter={[16, 16]}>
          <Col span={12}>
            <div style={{ textAlign: 'center', padding: '12px' }}>
              <Statistic
                title="Volume Total"
                value={volumeStats.totalVolume}
                suffix="MRU"
                valueStyle={{ color: '#2ecc71' }}
              />
            </div>
          </Col>
          <Col span={12}>
            <div style={{ textAlign: 'center', padding: '12px' }}>
              <Statistic
                title="Volume Moyen"
                value={volumeStats.avgVolume}
                suffix="MRU"
                valueStyle={{ color: '#3498db' }}
              />
            </div>
          </Col>
          <Col span={12}>
            <div style={{ textAlign: 'center', padding: '12px' }}>
              <Statistic
                title="Volume Max"
                value={volumeStats.maxVolume}
                suffix="MRU"
                valueStyle={{ color: '#f39c12' }}
              />
            </div>
          </Col>
          <Col span={12}>
            <div style={{ textAlign: 'center', padding: '12px' }}>
              <Statistic
                title="Transactions"
                value={data.length}
                valueStyle={{ color: '#9b59b6' }}
              />
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  // Dashboard layout - show performance metrics
  if (chartType === "performance") {
    return (
      <div style={{ width: "100%", height: 300, padding: '20px' }}>
        <Row gutter={[16, 16]}>
          <Col span={12}>
            <div style={{ textAlign: 'center', padding: '12px' }}>
              <Statistic
                title="Taux de Réussite"
                value={performanceStats.successRate}
                suffix="%"
                valueStyle={{ color: '#2ecc71' }}
              />
            </div>
          </Col>
          <Col span={12}>
            <div style={{ textAlign: 'center', padding: '12px' }}>
              <Statistic
                title="Tx/Hour"
                value={performanceStats.txPerHour}
                valueStyle={{ color: '#3498db' }}
              />
            </div>
          </Col>
          <Col span={12}>
            <div style={{ textAlign: 'center', padding: '12px' }}>
              <Statistic
                title="Moyenne"
                value={performanceStats.averageAmount}
                suffix="MRU"
                valueStyle={{ color: '#f39c12' }}
              />
            </div>
          </Col>
          <Col span={12}>
            <div style={{ textAlign: 'center', padding: '12px' }}>
              <Statistic
                title="Total"
                value={performanceStats.total}
                valueStyle={{ color: '#9b59b6' }}
              />
            </div>
          </Col>
        </Row>
      </div>
    );
  }

  // Default: show monthly trends
  return (
    <div style={{ width: "100%", height: 300 }}>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={byDay} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="month" 
            tick={{ fontSize: 12 }}
          />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip content={<CustomTooltip />} />
          <Bar 
            dataKey="count" 
            fill="#2ecc71" 
            radius={[4, 4, 0, 0]}
            maxBarSize={50}
          />
        </BarChart>
      </ResponsiveContainer>
      <div style={{ textAlign: 'center', marginTop: '8px' }}>
        <Text style={{ color: '#666', fontSize: '14px' }}>Tendances mensuelles</Text>
      </div>
    </div>
  );
} 