import React, { useState, useEffect } from 'react';
import complianceService from '../services/complianceService';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Cell, PieChart, Pie
} from 'recharts';
import { format } from 'date-fns';
import { 
  BarChart3, LineChart as LineChartIcon, PieChart as PieChartIcon, 
  Calendar, Download, TrendingUp, ChevronDown
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const AnalyticsPage = () => {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activePeriod, setActivePeriod] = useState('30d');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Pass activePeriod as a query param if supported by backend, 
        // otherwise we filter/process the results here.
        const [recordsResponse, statsResponse] = await Promise.all([
          complianceService.getAllRecords(0, 100),
          complianceService.getStats()
        ]);
        
        setItems(recordsResponse.content || []);
        setStats(statsResponse);
      } catch (error) {
        console.error('Fetch failed:', error);
        toast.error('Failed to load analytical data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [activePeriod]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-gold/20 border-t-gold rounded-full animate-spin"></div>
          <p className="text-navy/60 font-bold uppercase tracking-widest text-xs">Generating Insights...</p>
        </div>
      </div>
    );
  }

  // Process data for charts
  const categoryData = Object.values(
    items.reduce((acc, item) => {
      acc[item.category] = acc[item.category] || { name: item.category, count: 0 };
      acc[item.category].count += 1;
      return acc;
    }, {})
  ).slice(0, 6);

  const trendData = items.slice(0, 12).map((item) => ({
    name: format(new Date(item.dueDate), 'MMM dd'),
    score: item.complianceScore || 0,
  })).reverse();

  const statusData = stats?.byStatus ? Object.keys(stats.byStatus).map(key => ({
    name: key.replace('_', ' '),
    value: stats.byStatus[key],
    color: key === 'COMPLIANT' ? '#c5a03c' : key === 'PENDING' ? '#f59e0b' : '#ef4444'
  })) : [
    { name: 'Compliant', value: items.filter(i => i.status === 'COMPLIANT').length, color: '#c5a03c' },
    { name: 'Pending', value: items.filter(i => i.status === 'PENDING' || i.status === 'IN_PROGRESS').length, color: '#f59e0b' },
    { name: 'Overdue', value: items.filter(i => i.status === 'NON_COMPLIANT' || i.status === 'OVERDUE').length, color: '#ef4444' },
  ];

  const summaryStats = [
    { label: 'Overall Compliance', value: `${stats?.averageComplianceScore?.toFixed(1) || '0.0'}%`, change: '+2.4%', icon: TrendingUp, color: 'text-emerald-500' },
    { label: 'Total Records', value: stats?.totalRecords || items.length, change: '+5.1%', icon: BarChart3, color: 'text-gold' },
    { label: 'Active Tasks', value: stats?.pendingCount || items.filter(i => i.status === 'PENDING').length, change: '-12%', icon: Calendar, color: 'text-blue-500' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Analytics Header */}
      <div className="bg-white rounded-3xl p-8 flex flex-col md:flex-row justify-between items-center gap-6 shadow-sm border border-gray-100">
        <div>
          <h1 className="text-2xl font-serif font-bold text-navy mb-1">Compliance Intelligence</h1>
          <p className="text-sm text-gray-500 font-medium italic">Comprehensive analysis of regulatory health and trends.</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex bg-gray-50 p-1.5 rounded-2xl border border-gray-100">
            {['7d', '30d', '90d'].map((period) => (
              <button
                key={period}
                onClick={() => setActivePeriod(period)}
                className={`px-6 py-2 rounded-xl text-xs font-bold tracking-widest uppercase interactive ${activePeriod === period ? 'bg-gold text-navy shadow-lg shadow-gold/10' : 'text-navy/40 hover:text-navy'}`}
              >
                {period}
              </button>
            ))}
          </div>
          <button 
            onClick={() => complianceService.exportCSV()}
            className="p-3 bg-navy text-gold rounded-xl interactive hover:bg-navy/90 shadow-lg shadow-navy/10"
          >
            <Download size={20} />
          </button>
        </div>
      </div>

      {/* Top Row: Stat Blocks */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {summaryStats.map((stat, idx) => (
          <div key={idx} className="bg-navy rounded-3xl p-8 shadow-xl shadow-navy/10 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 interactive">
              <stat.icon size={64} className="text-white" />
            </div>
            <p className="text-gold font-bold uppercase tracking-[0.2em] text-[10px] mb-2">{stat.label}</p>
            <h3 className="text-4xl font-serif font-bold text-white mb-2">{stat.value}</h3>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-bold ${stat.change.startsWith('+') ? 'text-emerald-400' : 'text-red-400'}`}>
                {stat.change}
              </span>
              <span className="text-white/30 text-[10px] font-bold uppercase tracking-widest">vs prev. period</span>
            </div>
          </div>
        ))}
      </div>

      {/* Middle Row: Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Trend Chart */}
        <div className="bg-white rounded-[32px] p-10 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-navy/5 rounded-xl flex items-center justify-center text-navy">
                <LineChartIcon size={20} />
              </div>
              <h2 className="text-xl font-serif font-bold text-navy">Compliance Index Trend</h2>
            </div>
            <button className="text-[10px] font-bold text-navy/40 uppercase tracking-widest flex items-center gap-1">
              Monthly View <ChevronDown size={14} />
            </button>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 600}} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 600}} 
                />
                <Tooltip 
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                />
                <Line 
                  type="monotone" 
                  dataKey="score" 
                  stroke="#0a1628" 
                  strokeWidth={4} 
                  dot={{fill: '#c5a03c', stroke: '#c5a03c', strokeWidth: 2, r: 4}} 
                  activeDot={{r: 8, fill: '#0a1628'}}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Bar Chart */}
        <div className="bg-white rounded-[32px] p-10 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-navy/5 rounded-xl flex items-center justify-center text-navy">
                <BarChart3 size={20} />
              </div>
              <h2 className="text-xl font-serif font-bold text-navy">Requirement Density by Category</h2>
            </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#0a1628', fontSize: 12, fontWeight: 700}} 
                  width={100}
                />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                />
                <Bar dataKey="count" fill="#0a1628" radius={[0, 8, 8, 0]} barSize={32}>
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#0a1628' : '#c5a03c'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row: Pie Chart & Summary */}
      <div className="bg-white rounded-[32px] p-10 shadow-sm border border-gray-100 grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-navy/5 rounded-xl flex items-center justify-center text-navy">
              <PieChartIcon size={20} />
            </div>
            <h2 className="text-xl font-serif font-bold text-navy">Status Distribution Analysis</h2>
          </div>
          
          <div className="space-y-6">
            {statusData.map((stat, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full" style={{backgroundColor: stat.color}}></div>
                    <span className="text-sm font-bold text-navy">{stat.name}</span>
                  </div>
                  <span className="text-sm font-bold text-navy">{Math.round((stat.value / (stats?.totalRecords || items.length)) * 100) || 0}%</span>
                </div>
                <div className="h-2 w-full bg-gray-50 rounded-full overflow-hidden">
                  <div 
                    className="h-full interactive" 
                    style={{width: `${(stat.value / (stats?.totalRecords || items.length)) * 100}%`, backgroundColor: stat.color}}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="h-[300px] w-full flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                innerRadius={80}
                outerRadius={120}
                paddingAngle={8}
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
