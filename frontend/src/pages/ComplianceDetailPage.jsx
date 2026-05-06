import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import complianceService from '../services/complianceService';
import aiService from '../services/aiService';
import { 
  ArrowLeft, Zap, Calendar, Tag, Hash, Award, 
  Edit3, FileText, CheckCircle2, AlertCircle, Share2, Printer, Loader2
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import ScoreBadge from '../components/ScoreBadge';
import { format } from 'date-fns';
import { toast } from 'react-hot-toast';

const ComplianceDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  
  const [aiDescription, setAiDescription] = useState(null);
  const [aiRecommendations, setAiRecommendations] = useState(null);
  const [aiReport, setAiReport] = useState(null);

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const data = await complianceService.getRecordById(id);
        setItem(data);
        // If data already has AI fields, populate them
        if (data.aiDescription) setAiDescription(data.aiDescription);
        if (data.aiRecommendations) setAiRecommendations(data.aiRecommendations);
      } catch (error) {
        console.error('Error:', error);
        toast.error('Compliance record not found');
        navigate('/compliance');
      } finally {
        setLoading(false);
      }
    };
    fetchItem();
  }, [id, navigate]);

  const handleAiDescribe = async () => {
    setAiLoading(true);
    try {
      const result = await aiService.describeRecord(id, item);
      setAiDescription(result.description);
      toast.success('AI description generated');
    } catch (err) {
      toast.error('AI Analysis failed');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAiRecommend = async () => {
    setAiLoading(true);
    try {
      const result = await aiService.getRecommendations(id, item);
      setAiRecommendations(result.recommendations);
      toast.success('Recommendations generated');
    } catch (err) {
      toast.error('AI Recommendations failed');
    } finally {
      setAiLoading(false);
    }
  };

  const handleGenerateReport = async () => {
    setAiLoading(true);
    try {
      const result = await aiService.generateReport(id, item);
      setAiReport(result.report);
      toast.success('Full report generated');
    } catch (err) {
      toast.error('Report generation failed');
    } finally {
      setAiLoading(false);
    }
  };

  if (loading || !item) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-gold/20 border-t-gold rounded-full animate-spin"></div>
          <p className="text-navy/60 font-bold uppercase tracking-widest text-xs">Loading Details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-700">
      {/* Detail Header Bar */}
      <div className="bg-navy rounded-3xl p-10 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gold/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div className="space-y-4">
            <Link 
              to="/compliance" 
              className="inline-flex items-center gap-2 text-gold font-bold uppercase tracking-[0.2em] text-[10px] hover:text-white interactive"
            >
              <ArrowLeft size={14} /> Back to Registry
            </Link>
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <h1 className="text-3xl font-serif font-bold text-white leading-tight">
                {item.title}
              </h1>
              <StatusBadge status={item.status} />
            </div>
          </div>

          <div className="flex gap-3">
            <button className="p-3 bg-white/10 text-white rounded-xl interactive hover:bg-white/20 border border-white/10">
              <Share2 size={20} />
            </button>
            <button className="p-3 bg-white/10 text-white rounded-xl interactive hover:bg-white/20 border border-white/10" onClick={() => window.print()}>
              <Printer size={20} />
            </button>
            <Link to={`/compliance/${item.id}/edit`}>
              <button className="px-8 py-3 bg-gold text-navy font-bold rounded-xl interactive hover:bg-[#b08e30] flex items-center gap-2 shadow-lg shadow-gold/20">
                <Edit3 size={18} /> Edit Record
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Info Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Reference Code', value: item.regulationReference, icon: Hash, color: 'text-blue-500' },
          { label: 'Requirement Category', value: item.category, icon: Tag, color: 'text-purple-500' },
          { label: 'Submission Due Date', value: format(new Date(item.dueDate), 'MMMM dd, yyyy'), icon: Calendar, color: 'text-amber-500' },
          { label: 'Compliance Index', value: `${item.complianceScore || 0}% Score`, icon: Award, color: 'text-emerald-500' },
        ].map((stat, idx) => (
          <div key={idx} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-3">
              <div className={`p-2 rounded-lg bg-gray-50 ${stat.color}`}>
                <stat.icon size={18} />
              </div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{stat.label}</p>
            </div>
            <p className="text-base font-bold text-navy">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Description */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-3xl p-10 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-50">
              <FileText size={24} className="text-navy" />
              <h2 className="text-xl font-serif font-bold text-navy">Requirement Scope & Description</h2>
            </div>
            <div className="prose prose-navy max-w-none">
              <p className="text-gray-600 leading-relaxed whitespace-pre-line text-base font-medium">
                {item.description}
              </p>
            </div>
          </div>

          {/* AI Analysis Section */}
          <div className="bg-white rounded-3xl p-10 shadow-sm border border-gray-100 overflow-hidden relative">
            <div className="absolute top-0 right-0 p-10 pointer-events-none opacity-[0.03]">
              <Zap size={200} className="text-navy" />
            </div>
            
            <div className="flex items-center gap-3 mb-10">
              <div className="w-10 h-10 bg-gold/10 rounded-xl flex items-center justify-center text-gold">
                <Zap size={22} className="fill-gold" />
              </div>
              <h2 className="text-xl font-serif font-bold text-navy">AI-Powered Compliance Insights</h2>
            </div>

            <div className="space-y-6 relative z-10">
              {/* Description Panel */}
              <div className="bg-gold-light border-l-4 border-gold rounded-r-2xl p-8">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2 text-gold">
                    <CheckCircle2 size={16} />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Automated Risk Assessment</span>
                  </div>
                  <button 
                    disabled={aiLoading}
                    onClick={handleAiDescribe}
                    className="text-navy/40 hover:text-navy text-[10px] font-bold uppercase tracking-widest interactive disabled:opacity-50"
                  >
                    {aiDescription ? 'Re-analyze' : 'Analyze Now'}
                  </button>
                </div>
                {aiDescription ? (
                  <p className="text-navy/80 text-sm leading-relaxed font-medium">
                    {aiDescription}
                  </p>
                ) : (
                  <p className="text-navy/40 text-sm italic">Analysis pending...</p>
                )}
              </div>

              {/* Recommendations Panel */}
              <div className="bg-navy/[0.02] border-l-4 border-navy rounded-r-2xl p-8">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2 text-navy/40">
                    <AlertCircle size={16} />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Procedural Recommendations</span>
                  </div>
                  <button 
                    disabled={aiLoading}
                    onClick={handleAiRecommend}
                    className="text-navy/40 hover:text-navy text-[10px] font-bold uppercase tracking-widest interactive disabled:opacity-50"
                  >
                    {aiRecommendations ? 'Refresh' : 'Get Guidance'}
                  </button>
                </div>
                {aiRecommendations ? (
                  <div className="space-y-4">
                    {Array.isArray(aiRecommendations) ? aiRecommendations.map((rec, i) => (
                      <div key={i} className="flex gap-3">
                        <div className="w-5 h-5 rounded-full bg-navy/10 text-navy flex items-center justify-center text-[10px] font-bold shrink-0">{i+1}</div>
                        <p className="text-navy/60 text-sm leading-relaxed font-medium italic">{rec}</p>
                      </div>
                    )) : (
                      <p className="text-navy/60 text-sm leading-relaxed font-medium italic">{aiRecommendations}</p>
                    )}
                  </div>
                ) : (
                  <p className="text-navy/40 text-sm italic">Guidance pending...</p>
                )}
              </div>

              {/* Full Report Panel */}
              {aiReport && (
                <div className="bg-white border-2 border-navy/10 rounded-2xl p-8 animate-in slide-in-from-bottom-2">
                   <div className="flex items-center gap-2 mb-4 text-navy">
                    <FileText size={16} />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Executive Report</span>
                  </div>
                  <div className="prose prose-sm max-w-none text-navy/70 whitespace-pre-line">
                    {aiReport}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-10 flex gap-4">
               <button 
                disabled={aiLoading}
                onClick={handleGenerateReport}
                className="px-10 py-4 bg-navy text-gold font-bold rounded-2xl interactive hover:bg-navy/90 flex items-center gap-3 shadow-xl shadow-navy/20 disabled:opacity-50"
              >
                {aiLoading ? <Loader2 size={20} className="animate-spin" /> : <Zap size={20} className="fill-gold" />}
                Generate Intelligence Report
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Score & Status */}
        <div className="space-y-8">
          <div className="bg-white rounded-3xl p-10 shadow-sm border border-gray-100 flex flex-col items-center text-center">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-[0.2em] mb-8">Compliance Score</h3>
            <div className="relative mb-6">
              <div className="scale-[2]">
                <ScoreBadge score={item.complianceScore} />
              </div>
            </div>
            <div className="mt-8 pt-8 border-t border-gray-50 w-full space-y-4">
              <p className="text-xs font-bold text-navy/60 uppercase tracking-widest">Overall Health Index</p>
              <div className="h-2 w-full bg-gray-50 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gold interactive" 
                  style={{ width: `${item.complianceScore || 0}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="bg-navy text-white rounded-3xl p-10 shadow-xl shadow-navy/20">
            <h3 className="text-sm font-bold text-gold uppercase tracking-[0.2em] mb-6">Quick Metadata</h3>
            <div className="space-y-6">
              <div>
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Entity Reference</p>
                <p className="text-sm font-semibold">T-117 CAPSTONE LTD</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Audit Status</p>
                <p className="text-sm font-semibold italic text-gold/60">Verified Stable</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComplianceDetailPage;
