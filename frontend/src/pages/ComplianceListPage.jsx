import React, { useState, useEffect, useCallback } from 'react';
import complianceService from '../services/complianceService';
import { 
  Search, Download, Plus, FileText, ChevronLeft, ChevronRight, 
  Edit3, Trash2, Filter, Calendar, Eye, MoreVertical
} from 'lucide-react';
import { Link } from 'react-router-dom';
import StatusBadge from '../components/StatusBadge';
import ScoreBadge from '../components/ScoreBadge';
import { format } from 'date-fns';
import { toast } from 'react-hot-toast';

const ComplianceListPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [pageSize] = useState(10);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      let response;
      if (searchTerm) {
        response = await complianceService.searchRecords(searchTerm);
        // Search API might return a list or a page object depending on backend implementation
        const data = response.content || response;
        setItems(data);
        setTotalPages(response.totalPages || 1);
        setTotalElements(response.totalElements || data.length);
      } else {
        response = await complianceService.getAllRecords(page, pageSize);
        setItems(response.content || []);
        setTotalPages(response.totalPages || 0);
        setTotalElements(response.totalElements || 0);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load compliance items');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, page, pageSize]);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchData();
    }, 300);
    return () => clearTimeout(delayDebounce);
  }, [fetchData]);

  const handleExport = async () => {
    try {
      await complianceService.exportCSV();
      toast.success('Export started');
    } catch (error) {
      console.error('Export failed:', error);
      toast.error('Export failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this compliance item?')) {
      try {
        await complianceService.deleteRecord(id);
        toast.success('Item deleted successfully');
        fetchData();
      } catch (error) {
        console.error('Delete failed:', error);
        toast.error('Delete failed');
      }
    }
  };

  const filteredItems = items.filter(item => {
    const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
    const itemDate = new Date(item.dueDate);
    const matchesDateFrom = !dateFrom || itemDate >= new Date(dateFrom);
    const matchesDateTo = !dateTo || itemDate <= new Date(dateTo);
    return matchesStatus && matchesDateFrom && matchesDateTo;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      {/* Page Header */}
      <div className="bg-navy rounded-3xl p-8 flex flex-col md:flex-row justify-between items-center gap-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gold/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
        <div className="relative z-10">
          <h1 className="text-3xl font-serif font-bold text-white mb-2">Compliance Registry</h1>
          <p className="text-white/60 font-medium">Manage and monitor regulatory obligations for your entity.</p>
        </div>
        <div className="relative z-10 flex gap-3">
          <button 
            onClick={handleExport}
            className="px-6 py-3 bg-white/10 text-white font-bold rounded-xl interactive hover:bg-white/20 flex items-center gap-2 border border-white/10 backdrop-blur-md"
          >
            <Download size={18} /> Export
          </button>
          <Link to="/compliance/new">
            <button className="px-6 py-3 bg-gold text-navy font-bold rounded-xl interactive hover:bg-[#b08e30] flex items-center gap-2 shadow-lg shadow-gold/20">
              <Plus size={18} /> Add New Requirement
            </button>
          </Link>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 grid grid-cols-1 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <div className="lg:col-span-2 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text"
            placeholder="Search by title or reference..."
            className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl p-[10px_10px_10px_44px] text-sm font-medium focus:border-gold interactive outline-none"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(0);
            }}
          />
        </div>
        
        <div className="relative">
          <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <select 
            className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl p-[10px_10px_10px_44px] text-sm font-bold text-navy/70 focus:border-gold interactive outline-none appearance-none cursor-pointer"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Status</option>
            <option value="COMPLIANT">Compliant</option>
            <option value="PENDING">Pending</option>
            <option value="NON_COMPLIANT">Overdue</option>
          </select>
        </div>

        <div className="relative lg:col-span-2 flex items-center gap-2">
          <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
          <input 
            type="date"
            className="flex-1 bg-gray-50 border-2 border-gray-100 rounded-xl p-[10px_10px_10px_44px] text-xs font-bold text-navy/70 focus:border-gold interactive outline-none"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
          />
          <span className="text-gray-300 font-bold">to</span>
          <input 
            type="date"
            className="flex-1 bg-gray-50 border-2 border-gray-100 rounded-xl p-[10px] text-xs font-bold text-navy/70 focus:border-gold interactive outline-none"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
          />
        </div>

        <button 
          onClick={() => {
            setSearchTerm('');
            setStatusFilter('ALL');
            setDateFrom('');
            setDateTo('');
            setPage(0);
          }}
          className="bg-gray-50 text-navy/40 font-bold uppercase tracking-widest text-[10px] rounded-xl hover:bg-gray-100 interactive"
        >
          Reset Filters
        </button>
      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-navy text-white/50 text-[10px] font-bold uppercase tracking-[0.2em]">
                <th className="px-8 py-5">Regulation Item</th>
                <th className="px-6 py-5">Category</th>
                <th className="px-6 py-5">Status</th>
                <th className="px-6 py-5 text-center">Score</th>
                <th className="px-6 py-5">Due Date</th>
                <th className="px-8 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                [...Array(pageSize)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan="6" className="px-8 py-8 h-24 bg-gray-50/20"></td>
                  </tr>
                ))
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-8 py-24 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <FileText size={48} className="text-gray-200" />
                      <p className="text-gray-400 font-medium italic">No compliance records match your current criteria.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="group hover:bg-gold/5 interactive">
                    <td className="px-8 py-5">
                      <h4 className="text-[15px] font-bold text-navy group-hover:text-gold interactive mb-1">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-gray-400 font-medium uppercase tracking-widest">
                        {item.regulationReference}
                      </p>
                    </td>
                    <td className="px-6 py-5">
                      <span className="px-3 py-1 bg-gray-100 text-gray-500 rounded-full text-[10px] font-bold uppercase tracking-widest">
                        {item.category}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-6 py-5 flex justify-center">
                      <ScoreBadge score={item.complianceScore} />
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-sm font-semibold text-navy">
                        <Calendar size={14} className="text-gray-400" />
                        {format(new Date(item.dueDate), 'MMM dd, yyyy')}
                      </div>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 interactive">
                        <Link to={`/compliance/${item.id}`}>
                          <button className="p-2 text-navy hover:bg-navy hover:text-white rounded-lg interactive" title="View Details">
                            <Eye size={18} />
                          </button>
                        </Link>
                        <Link to={`/compliance/${item.id}/edit`}>
                          <button className="p-2 text-gold hover:bg-gold hover:text-navy rounded-lg interactive" title="Edit Record">
                            <Edit3 size={18} />
                          </button>
                        </Link>
                        <button 
                          onClick={() => handleDelete(item.id)}
                          className="p-2 text-red-500 hover:bg-red-500 hover:text-white rounded-lg interactive" 
                          title="Delete Record"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                      <MoreVertical className="text-gray-300 group-hover:hidden ml-auto" size={18} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Row */}
        <div className="p-8 border-t border-gray-50 flex flex-col sm:flex-row justify-between items-center gap-6">
          <p className="text-xs font-bold text-navy/40 uppercase tracking-widest">
            Showing <span className="text-navy">{filteredItems.length}</span> of <span className="text-navy">{totalElements}</span> records
          </p>
          <div className="flex items-center gap-3">
            <button 
              disabled={page === 0}
              onClick={() => setPage(p => p - 1)}
              className="p-3 border-2 border-gray-100 rounded-xl text-gray-400 hover:border-gold hover:text-gold interactive disabled:opacity-30 disabled:pointer-events-none"
            >
              <ChevronLeft size={20} />
            </button>
            <div className="flex gap-2">
              {[...Array(totalPages)].map((_, i) => (
                <button 
                  key={i}
                  onClick={() => setPage(i)}
                  className={`w-10 h-10 rounded-xl text-xs font-bold interactive ${page === i ? 'bg-gold text-navy shadow-lg shadow-gold/20' : 'bg-gray-50 text-navy/40 hover:bg-gray-100'}`}
                >
                  {i + 1}
                </button>
              )).slice(0, 5)}
            </div>
            <button 
              disabled={page >= totalPages - 1}
              onClick={() => setPage(p => p + 1)}
              className="p-3 border-2 border-gray-100 rounded-xl text-gray-400 hover:border-gold hover:text-gold interactive disabled:opacity-30 disabled:pointer-events-none"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComplianceListPage;
