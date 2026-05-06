import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import complianceService from '../services/complianceService';
import aiService from '../services/aiService';
import { ArrowLeft, Loader2, Save, X, Info, Zap } from 'lucide-react';
import { toast } from 'react-hot-toast';

const ComplianceCreateEditPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    regulationReference: '',
    category: 'DISCLOSURE',
    status: 'PENDING',
    dueDate: '',
    priority: 'MEDIUM',
    complianceScore: 0,
  });

  const [aiInsights, setAiInsights] = useState(null);

  useEffect(() => {
    if (id) {
      const fetchItem = async () => {
        setFetching(true);
        try {
          const data = await complianceService.getRecordById(id);
          setFormData(data);
        } catch (error) {
          console.error('Fetch failed:', error);
          toast.error('Failed to load compliance record');
          navigate('/compliance');
        } finally {
          setFetching(false);
        }
      };
      fetchItem();
    }
  }, [id, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let savedRecord;
      if (id) {
        savedRecord = await complianceService.updateRecord(id, formData);
        toast.success('Compliance record updated successfully');
      } else {
        savedRecord = await complianceService.createRecord(formData);
        toast.success('New compliance record created');
        
        // Step 11 requirement: trigger AI description after create
        setAiAnalyzing(true);
        try {
          const insight = await aiService.describeRecord(savedRecord.id, savedRecord);
          setAiInsights(insight);
          toast.success('AI insights generated');
        } catch (aiErr) {
          console.error('AI analysis failed:', aiErr);
        } finally {
          setAiAnalyzing(false);
        }
      }
      
      // If we're not showing the AI panel immediately, navigate back
      if (id || !aiInsights) {
        navigate('/compliance');
      }
    } catch (error) {
      console.error('Save failed:', error);
      const apiMessage = error.response?.data?.message || error.response?.data?.errors;
      toast.error(typeof apiMessage === 'string' ? apiMessage : 'Unable to save changes. Please check all fields.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-gold/20 border-t-gold rounded-full animate-spin"></div>
          <p className="text-navy/60 font-bold uppercase tracking-widest text-xs">Retrieving Record...</p>
        </div>
      </div>
    );
  }

  const labelStyle = "block text-[11px] font-bold text-navy/60 uppercase tracking-[0.15em] mb-2 ml-1";
  const inputStyle = "w-full border-2 border-gray-100 rounded-xl p-4 text-[15px] font-medium outline-none focus:border-gold interactive bg-gray-50/30 focus:bg-white disabled:opacity-50";

  return (
    <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Page Header */}
      <div className="flex items-center justify-between mb-8 px-4">
        <div className="flex items-center gap-4">
          <Link 
            to="/compliance" 
            className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-navy hover:text-gold shadow-sm border border-gray-100 interactive"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-serif font-bold text-navy">
              {id ? 'Edit Compliance Record' : 'Create New Requirement'}
            </h1>
            <p className="text-sm text-gray-500 font-medium italic">
              {id ? `Record ID: ${id}` : 'Drafting new regulatory obligation'}
            </p>
          </div>
        </div>
      </div>

      {/* AI Panel (Shown after create if success) */}
      {aiInsights && (
        <div className="mb-8 bg-gold-light border-l-8 border-gold rounded-3xl p-8 shadow-xl animate-in zoom-in-95 duration-500">
          <div className="flex items-center gap-3 mb-4 text-gold">
            <Zap size={24} className="fill-gold" />
            <h2 className="text-xl font-serif font-bold text-navy">Instant AI Assessment</h2>
          </div>
          <p className="text-navy/80 leading-relaxed font-medium mb-6">
            {aiInsights.description}
          </p>
          <button 
            onClick={() => navigate('/compliance')}
            className="text-navy font-bold uppercase tracking-widest text-xs hover:underline"
          >
            Dismiss and return to list
          </button>
        </div>
      )}

      {/* Main Form Card */}
      <form onSubmit={handleSubmit} className="bg-white rounded-[32px] shadow-xl shadow-navy/5 border border-gray-100 overflow-hidden border-t-8 border-t-gold">
        <div className="p-10 space-y-10">
          <section>
            <div className="flex items-center gap-3 mb-6 pb-2 border-b border-gray-50">
              <div className="w-8 h-8 bg-navy/5 rounded-lg flex items-center justify-center text-navy">
                <Info size={18} />
              </div>
              <h3 className="text-lg font-serif font-bold text-navy">General Information</h3>
            </div>
            
            <div className="space-y-6">
              <div>
                <label className={labelStyle}>Requirement Title</label>
                <input 
                  type="text"
                  disabled={loading || aiAnalyzing}
                  placeholder="e.g. Quarterly Financial Disclosure"
                  className={inputStyle}
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={labelStyle}>Regulatory Category</label>
                  <select 
                    disabled={loading || aiAnalyzing}
                    className={`${inputStyle} cursor-pointer appearance-none`}
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                  >
                    <option value="DISCLOSURE">Disclosure</option>
                    <option value="FILING">Filing</option>
                    <option value="REPORTING">Reporting</option>
                    <option value="MEETING">Meeting</option>
                  </select>
                </div>
                <div>
                  <label className={labelStyle}>Priority Level</label>
                  <select 
                    disabled={loading || aiAnalyzing}
                    className={`${inputStyle} cursor-pointer appearance-none`}
                    value={formData.priority || 'MEDIUM'}
                    onChange={(e) => setFormData({...formData, priority: e.target.value})}
                  >
                    <option value="LOW">Low Priority</option>
                    <option value="MEDIUM">Medium Priority</option>
                    <option value="HIGH">High Priority</option>
                    <option value="CRITICAL">Critical / Urgent</option>
                  </select>
                </div>
              </div>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-6 pb-2 border-b border-gray-50">
              <div className="w-8 h-8 bg-navy/5 rounded-lg flex items-center justify-center text-navy">
                <Save size={18} />
              </div>
              <h3 className="text-lg font-serif font-bold text-navy">Timing & Reference</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className={labelStyle}>Due Date</label>
                <input 
                  type="date"
                  disabled={loading || aiAnalyzing}
                  className={inputStyle}
                  value={formData.dueDate}
                  onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className={labelStyle}>Regulation Reference</label>
                <input 
                  type="text"
                  disabled={loading || aiAnalyzing}
                  placeholder="e.g. SEBI LODR REG-30"
                  className={inputStyle}
                  value={formData.regulationReference}
                  onChange={(e) => setFormData({...formData, regulationReference: e.target.value})}
                  required
                />
              </div>
            </div>
          </section>

          <section>
            <label className={labelStyle}>Detailed Description & Scope</label>
            <textarea 
              disabled={loading || aiAnalyzing}
              placeholder="Provide a detailed explanation of the compliance requirement..."
              className={`${inputStyle} h-40 resize-none`}
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              required
            ></textarea>
          </section>
        </div>

        <div className="bg-gray-50 p-8 flex justify-end gap-4 border-t border-gray-100">
          <button 
            type="button"
            disabled={loading || aiAnalyzing}
            onClick={() => navigate('/compliance')}
            className="px-8 py-3 bg-white border-2 border-gray-100 text-navy font-bold rounded-xl interactive hover:border-navy flex items-center gap-2 disabled:opacity-50"
          >
            <X size={18} /> Discard Changes
          </button>
          <button 
            type="submit"
            className="px-8 py-3 bg-navy text-gold font-bold rounded-xl interactive hover:bg-navy/90 flex items-center gap-2 shadow-lg shadow-navy/20 disabled:opacity-50"
            disabled={loading || aiAnalyzing}
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            {aiAnalyzing ? 'AI Analyzing...' : (id ? 'Update Record' : 'Create Requirement')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ComplianceCreateEditPage;
