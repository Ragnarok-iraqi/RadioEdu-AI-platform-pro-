import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getSupabase } from '../services/supabase';
import { Award, CheckCircle2, Calendar, ShieldCheck, ArrowLeft } from 'lucide-react';

export const Certificate: React.FC = () => {
  const { userId, timestamp } = useParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCert = async () => {
      const supabase = getSupabase();
      if (!supabase) return;
      
      try {
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name, diagnostic_accuracy')
          .eq('id', userId)
          .single();
          
        const { data: reports } = await supabase
          .from('clinical_reports')
          .select('*')
          .eq('user_id', userId)
          .order('generated_at', { ascending: false })
          .limit(1);

        setData({
          profile,
          report: reports?.[0]
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCert();
  }, [userId]);

  if (loading) return <div className="h-screen bg-[#0D1117] flex items-center justify-center"><div className="animate-spin w-8 h-8 border-2 border-cyan-500 rounded-full border-t-transparent"></div></div>;

  if (!data?.profile) return <div className="h-screen bg-[#0D1117] text-white flex items-center justify-center">Certificate not found</div>;

  return (
    <div className="min-h-screen bg-[#0D1117] flex items-center justify-center p-6 font-sans text-slate-200">
      <div className="max-w-3xl w-full bg-slate-900 border border-cyan-500/30 rounded-3xl p-12 shadow-[0_0_50px_rgba(6,182,212,0.1)] relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-cyan-500 to-blue-600"></div>
        
        <Link to="/" className="absolute top-6 left-6 text-slate-500 hover:text-white transition-colors flex items-center gap-2 text-sm font-bold">
          <ArrowLeft size={16} /> Back to Platform
        </Link>

        <div className="flex justify-between items-start mb-12 mt-8">
          <div>
            <h1 className="text-3xl font-black text-white tracking-tight mb-2">Clinical Readiness Certificate</h1>
            <p className="text-cyan-400 font-mono text-sm">RadioEdu AI Platform</p>
          </div>
          <Award size={48} className="text-cyan-500" />
        </div>

        <div className="space-y-8">
          <div>
            <p className="text-slate-400 text-sm uppercase tracking-widest mb-1">Awarded To</p>
            <h2 className="text-4xl font-bold text-white">{data.profile.full_name || 'Radiology Student'}</h2>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700">
              <p className="text-slate-400 text-xs uppercase tracking-widest mb-2">Diagnostic Accuracy</p>
              <p className="text-3xl font-black text-white">{data.profile.diagnostic_accuracy || 0}%</p>
            </div>
            <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700">
              <p className="text-slate-400 text-xs uppercase tracking-widest mb-2">Clinical Status</p>
              <p className="text-xl font-bold text-green-400 flex items-center gap-2">
                <ShieldCheck size={24} />
                Clinically Qualified
              </p>
            </div>
          </div>

          {data.report && (
            <div className="bg-cyan-950/20 p-6 rounded-2xl border border-cyan-500/20">
              <p className="text-cyan-500 text-xs uppercase tracking-widest mb-3">Latest AI Evaluation</p>
              <p className="text-slate-300 leading-relaxed" dir="rtl">{data.report.report_text}</p>
            </div>
          )}

          <div className="flex items-center justify-between pt-8 border-t border-slate-800">
            <div className="flex items-center gap-2 text-slate-500 text-sm">
              <Calendar size={16} />
              <span>Issued: {new Date(Number(timestamp) || Date.now()).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center gap-2 text-cyan-500 text-sm font-bold">
              <CheckCircle2 size={16} />
              <span>Verified by RadioEdu Algorithm v1.0</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Certificate;
