import React, { useState, useEffect } from 'react';
import complianceService from '../services/complianceService';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { 
  FileCheck, Clock, AlertCircle, ListChecks,
  TrendingUp, TrendingDown, Calendar, ArrowRight
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import ScoreBadge from '../components/ScoreBadge';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [recentItems, setRecentItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [statsData, listData] = await Promise.all([
          complianceService.getStats(),
          complianceService.getAllRecords(0, 5)
        ]);
        setStats(statsData);
        setRecentItems(listData.content || []);
        setError(null);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('Failed to load dashboard statistics.');
        toast.error('Failed to sync with server');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-gold/20 border-t-gold rounded-full animate-spin"></div>
          <p className="text-navy/60 font-bold uppercase tracking-widest text-xs">Synchronizing Data...</p>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="m-8 p-12 bg-white rounded-3xl border-2 border-red-50 flex flex-col items-center gap-6 shadow-xl">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center">
          <AlertCircle size={40} className="text-red-500" />
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-serif font-bold text-navy mb-2">System Error</h2>
          <p className="text-gray-500 max-w-md">{error}</p>
        </div>
        <button 
          onClick={() => window.location.reload()}
          className="px-8 py-3 bg-navy text-white font-bold rounded-xl interactive hover:bg-navy/90"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const kpis = [
    { 
      title: 'Total Records', 
      value: stats.totalRecords || 0, 
      trend: '+2.5%', 
      isUp: true, 
      icon: ListChecks, 
      color: 'blue' 
    },
    { 
      title: 'Compliant', 
      value: stats.completedCount || 0, 
      trend: '+5.1%', 
      isUp: true, 
      icon: FileCheck, 
      color: 'green' 
    },
    { 
      title: 'Pending Review', 
      value: stats.pendingCount || 0, 
      trend: '-1.2%', 
      isUp: false, 
      icon: Clock, 
      color: 'yellow' 
    },
    { 
      title: 'Overdue', 
      value: stats.overdueCount || (stats.byStatus?.NON_COMPLIANT || 0), 
      trend: '+0.4%', 
      isUp: true, 
      icon: AlertCircle, 
      color: 'red' 
    },
  ];

  const chartData = stats.byStatus ? Object.keys(stats.byStatus).map(key => ({
    name: key.replace('_', ' '),
    value: stats.byStatus[key]
  })) : [];

  const colorMap = {
    blue: 'border-blue-500 text-blue-600 bg-blue-50',
    green: 'border-green-500 text-green-600 bg-green-50',
    yellow: 'border-yellow-500 text-yellow-600 bg-yellow-50',
    red: 'border-red-500 text-red-600 bg-red-50'
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, idx) => (
          <div key={idx} className={`bg-white rounded-2xl border-t-4 p-6 shadow-sm interactive hover:shadow-md ${colorMap[kpi.color].split(' ')[0]}`}>
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-xl ${colorMap[kpi.color].split(' ').slice(1).join(' ')}`}>
                <kpi.icon size={24} />
              </div>
              <div className={`flex items-center gap-1 text-xs font-bold ${kpi.isUp ? 'text-green-600' : 'text-red-500'}`}>
                {kpi.isUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                {kpi.trend}
              </div>
            </div>
            <p className="text-gray-500 text-[11px] font-bold uppercase tracking-wider mb-1">{kpi.title}</p>
            <h3 className="text-3xl font-serif font-bold text-navy">{kpi.value}</h3>
          </div>
        ))}
      </div>

      {/* Charts & Tables Container */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recharts Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-xl font-serif font-bold text-navy">Compliance Status Overview</h2>
            <Link to="/analytics" className="text-gold text-xs font-bold uppercase tracking-widest flex items-center gap-2 hover:underline">
              View Detailed Analytics <ArrowRight size={14} />
            </Link>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 600}} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 600}} 
                />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={45}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#0a1628' : '#c5a03c'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity Table */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
          <div className="p-8 border-b border-gray-50">
            <h2 className="text-xl font-serif font-bold text-navy">Recent Activity</h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            {recentItems.length > 0 ? (
              <div className="divide-y divide-gray-50">
                {recentItems.map((item) => (
                  <Link 
                    key={item.id} 
                    to={`/compliance/${item.id}`}
                    className="block p-6 hover:bg-gray-50 interactive group"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <StatusBadge status={item.status} />
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter flex items-center gap-1">
                        <Calendar size={12} />
                        {format(new Date(item.dueDate), 'MMM dd')}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-navy group-hover:text-gold interactive line-clamp-1 mb-1">
                      {item.title}
                    </h4>
                    <p className="text-[11px] text-gray-400 font-medium uppercase tracking-widest">
                      {item.regulationReference}
                    </p>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                <p className="text-gray-400 italic">No recent activity recorded.</p>
              </div>
            )}
          </div>
          <Link 
            to="/compliance" 
            className="p-6 bg-gray-50 text-center text-xs font-bold text-navy uppercase tracking-widest hover:bg-gold hover:text-navy interactive"
          >
            View All Records
          </Link>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
