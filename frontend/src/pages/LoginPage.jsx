import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';
import { Shield, Loader2, Mail, Lock, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Successfully authenticated');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex w-full overflow-hidden font-sans">
      {/* LEFT PANEL - 55% */}
      <div className="hidden lg:flex lg:w-[55%] bg-navy p-16 flex-col justify-between relative overflow-hidden">
        <div className="absolute top-0 right-0 w-full h-full opacity-5 pointer-events-none">
          <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-gold blur-[120px]"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-gold blur-[80px]"></div>
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-20">
            <div className="w-14 h-14 bg-gold rounded-2xl flex items-center justify-center shadow-lg shadow-gold/20">
              <Shield className="text-white" size={32} />
            </div>
            <span className="font-bold text-lg text-gold tracking-[0.2em] uppercase">SEBI LODR</span>
          </div>

          <div className="space-y-8 max-w-xl">
            <h1 className="text-[56px] leading-[1.1] text-white font-serif font-bold">
              Regulatory Compliance, <br />
              <span className="text-gold">Simplified.</span>
            </h1>
            <p className="text-gray-400 text-lg leading-relaxed font-medium">
              Enterprise-grade compliance monitoring for listed entities. 
              Stay ahead of regulatory changes with AI-powered insights.
            </p>
            
            <div className="grid grid-cols-2 gap-6 pt-10">
              {[
                'Automated Reminders', 
                'AI-Driven Analysis', 
                'Audit Ready Reporting', 
                'Enterprise Compliance v2.0'
              ].map((feature, idx) => (
                <div key={idx} className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-full px-5 py-3 backdrop-blur-sm interactive hover:bg-white/10">
                  <CheckCircle2 className="text-gold shrink-0" size={20} />
                  <span className="text-white/90 text-sm font-semibold tracking-wide">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="relative z-10 pt-12 border-t border-white/10 flex items-center justify-between">
          <p className="text-white/40 text-sm font-medium tracking-wider">
            Trusted by 500+ Listed Companies
          </p>
        </div>
      </div>

      {/* RIGHT PANEL - 45% */}
      <div className="flex-1 bg-white p-8 sm:p-16 lg:p-24 flex items-center justify-center relative">
        <div className="max-w-[440px] w-full">
          <div className="mb-12">
            <h2 className="text-[32px] text-navy font-serif font-bold mb-2">Welcome back</h2>
            <p className="text-gray-500 font-medium italic">Please enter your credentials to access the portal.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2 group">
              <label className="block text-[11px] font-bold text-navy/60 uppercase tracking-[0.15em] ml-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-gold interactive" size={18} />
                <input 
                  type="email"
                  disabled={loading}
                  placeholder="admin@sebi-lodr.gov.in"
                  className="w-full border-2 border-gray-100 rounded-xl p-[14px_14px_14px_48px] text-[15px] font-medium outline-none focus:border-gold interactive bg-gray-50/50 focus:bg-white disabled:opacity-50"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2 group">
              <label className="block text-[11px] font-bold text-navy/60 uppercase tracking-[0.15em] ml-1">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-gold interactive" size={18} />
                <input 
                  type={showPassword ? 'text' : 'password'}
                  disabled={loading}
                  placeholder="••••••••"
                  className="w-full border-2 border-gray-100 rounded-xl p-[14px_48px_14px_48px] text-[15px] font-medium outline-none focus:border-gold interactive bg-gray-50/50 focus:bg-white disabled:opacity-50"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button 
                  type="button"
                  disabled={loading}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-navy interactive disabled:opacity-50"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button 
              type="submit" 
              className="w-full bg-gold text-navy font-bold rounded-xl p-4 text-[16px] shadow-lg shadow-gold/20 hover:bg-[#b08e30] hover:-translate-y-0.5 active:translate-y-0 interactive flex items-center justify-center gap-3 mt-8 disabled:opacity-50 disabled:transform-none"
              disabled={loading}
            >
              {loading ? <Loader2 size={22} className="animate-spin" /> : "Sign In to Dashboard"}
            </button>
          </form>

          <div className="mt-12 flex items-center gap-4 py-4 px-6 bg-navy/[0.03] rounded-2xl border border-gray-100">
            <Shield className="text-gold shrink-0" size={24} />
            <p className="text-navy/60 text-[11px] leading-relaxed font-semibold">
              <span className="text-navy">Security Notice:</span> This session is protected by end-to-end encryption. All access attempts are recorded for auditing purposes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
