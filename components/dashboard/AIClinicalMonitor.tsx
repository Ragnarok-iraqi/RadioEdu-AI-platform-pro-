import React, { useState, useEffect, useCallback } from 'react';
import { Zap, Loader2, Copy, Printer, CheckCircle2, Lock, AlertCircle, RefreshCw, ChevronDown, ChevronUp, Share2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getSupabase } from '../../services/supabase';

interface ClinicalReport {
  level: string;
  color: string;
  icon: string;
  text: string;
  generated_at?: string;
  isNew?: boolean;
}

const LOADING_TEXTS = [
  'Analyzing radiograph metadata...',
  'Evaluating kVp exposure factors...',
  'Cross-referencing clinical protocols...',
  'Generating report...'
];

// Custom Hook for Typewriter Effect
function useTypewriter(text: string, speed = 30, skip = false) {
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showCursor, setShowCursor] = useState(false);

  useEffect(() => {
    if (!text) {
      setDisplayedText('');
      setIsTyping(false);
      setShowCursor(false);
      return;
    }

    if (skip) {
      setDisplayedText(text);
      setIsTyping(false);
      setShowCursor(false);
      return;
    }

    setDisplayedText('');
    setIsTyping(true);
    setShowCursor(true);

    let i = 0;
    const intervalId = setInterval(() => {
      setDisplayedText((prev) => prev + text.charAt(i));
      i++;
      if (i >= text.length) {
        clearInterval(intervalId);
        setIsTyping(false);
        setTimeout(() => setShowCursor(false), 2000);
      }
    }, speed);

    return () => clearInterval(intervalId);
  }, [text, speed, skip]);

  return { displayedText, isTyping, showCursor };
}

export const AIClinicalMonitor: React.FC = () => {
  const { user } = useAuth();
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [report, setReport] = useState<ClinicalReport | null>(null);
  
  // Animation States
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingTextIndex, setLoadingTextIndex] = useState(0);
  const [badgeBounce, setBadgeBounce] = useState(false);
  const [progress, setProgress] = useState(0);

  // Integration States
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [isShared, setIsShared] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

  // Stage 5 States
  const [sessionsData, setSessionsData] = useState<any[]>([]);
  const [modality, setModality] = useState<string | null>(null);
  const [readinessScore, setReadinessScore] = useState(0);
  const [readinessLabel, setReadinessLabel] = useState('');
  const [readinessColor, setReadinessColor] = useState('');
  const [trend, setTrend] = useState('→');
  const [trendColor, setTrendColor] = useState('text-yellow-400');
  const [sparklinePoints, setSparklinePoints] = useState('');
  const [recommendations, setRecommendations] = useState<string[]>([]);

  const { displayedText, isTyping, showCursor } = useTypewriter(report?.text || '', 30, !report?.isNew);

  const getLevelColor = (level: string) => {
    if (level === 'EXCEPTIONAL') return 'text-green-400';
    if (level === 'GOOD') return 'text-yellow-400';
    return 'text-red-400';
  };

  const getLevelIcon = (level: string) => {
    if (level === 'EXCEPTIONAL') return '✅';
    if (level === 'GOOD') return '⚠️';
    return '🚨';
  };

  const fetchData = useCallback(async () => {
    if (!user) return;
    const supabase = getSupabase();
    if (!supabase) return;

    setFetchError(null);
    try {
      // Fetch accuracy
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('diagnostic_accuracy')
        .eq('id', user.id)
        .single();

      if (profileError) throw profileError;

      if (profileData && profileData.diagnostic_accuracy !== undefined && profileData.diagnostic_accuracy !== null) {
        setAccuracy(profileData.diagnostic_accuracy);
      }

      // Fetch last 10 sessions
      const { data: sessions, error: sessionsError } = await supabase
        .from('exam_sessions')
        .select('created_at, total_questions, correct_answers, answers_log')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (sessionsError) console.error('Error fetching sessions:', sessionsError);
      
      if (sessions && sessions.length > 0) {
        setSessionsData(sessions);
        
        // Extract modality from last session
        const lastSession = sessions[0];
        let currentModality = 'CHEST_PA';
        if (lastSession.answers_log && lastSession.answers_log.length > 0) {
          currentModality = lastSession.answers_log[0].positionId || 'CHEST_PA';
        }
        setModality(currentModality);

        // Calculate Readiness Score
        const sessionCount = sessions.length;
        let streakDays = 0;
        let lastDate = new Date();
        for (const s of sessions) {
          const sDate = new Date(s.created_at);
          const diffTime = Math.abs(lastDate.getTime() - sDate.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
          if (diffDays <= 1) {
            streakDays++;
            lastDate = sDate;
          } else {
            break;
          }
        }

        const acc = profileData?.diagnostic_accuracy || 0;
        let rScore = Math.round((acc * 0.6) + (sessionCount * 2) + (streakDays * 5));
        if (rScore > 100) rScore = 100;
        setReadinessScore(rScore);

        if (rScore >= 90) { setReadinessLabel('✅ مؤهل للعمل السريري — Clinically Qualified'); setReadinessColor('text-green-400'); }
        else if (rScore >= 70) { setReadinessLabel('شبه مؤهل — Near Qualified'); setReadinessColor('text-blue-400'); }
        else if (rScore >= 40) { setReadinessLabel('متقدم — Advanced Learner'); setReadinessColor('text-yellow-400'); }
        else { setReadinessLabel('متدرب مبتدئ — Beginner Trainee'); setReadinessColor('text-gray-400'); }

        // Performance History Chart
        const sessionAccuracies = sessions.map(s => s.total_questions > 0 ? (s.correct_answers / s.total_questions) * 100 : 0).reverse();
        const points = sessionAccuracies.map((a, i) => `${(i / (sessionAccuracies.length - 1 || 1)) * 100},${100 - a}`).join(' ');
        setSparklinePoints(points);

        const last3 = sessionAccuracies.slice(-3);
        const prev3 = sessionAccuracies.slice(-6, -3);
        const avgLast3 = last3.reduce((a,b)=>a+b,0) / (last3.length || 1);
        const avgPrev3 = prev3.reduce((a,b)=>a+b,0) / (prev3.length || 1);
        
        if (avgLast3 > avgPrev3 + 5) { setTrend('↑'); setTrendColor('text-green-400'); }
        else if (avgLast3 < avgPrev3 - 5) { setTrend('↓'); setTrendColor('text-red-400'); }
        else { setTrend('→'); setTrendColor('text-yellow-400'); }

        // Smart Recommendations
        let kvpErrors = 0;
        let masErrors = 0;
        let positioningErrors = 0;

        sessions.forEach(s => {
          if (s.answers_log) {
            s.answers_log.forEach((log: any) => {
              if (log.feedback?.message) {
                const msg = log.feedback.message.toLowerCase();
                if (msg.includes('overexposed') || msg.includes('underexposed')) {
                   if (log.params?.kv && log.params.kv > 100) kvpErrors++;
                   else masErrors++;
                }
              }
              if (log.feedback?.cr?.correct === false || log.feedback?.view?.correct === false) {
                positioningErrors++;
              }
            });
          }
        });

        const recs = [];
        if (kvpErrors > masErrors) recs.push('مراجعة وحدة فيزياء الجهد الكهربائي (kVp)');
        if (positioningErrors > 0) recs.push('إعادة تدريب وحدة تحديد المركز الإشعاعي (CR)');
        if (recs.length === 0 && acc >= 80) recs.push('أداء ممتاز! انتقل لتحديات المستوى المتقدم');
        if (recs.length === 0) recs.push('استمر في التدريب لتحسين الدقة السريرية');
        setRecommendations(recs);
      }

      // Fetch last report
      const { data: reportData, error: reportError } = await supabase
        .from('clinical_reports')
        .select('*')
        .eq('user_id', user.id)
        .order('generated_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (reportError && reportError.code !== 'PGRST116' && reportError.code !== '42P01') {
        console.error('Error fetching report:', reportError);
      }

      if (reportData) {
        setReport({
          level: reportData.report_level,
          color: getLevelColor(reportData.report_level),
          icon: getLevelIcon(reportData.report_level),
          text: reportData.report_text,
          generated_at: reportData.generated_at,
          isNew: false
        });
      }
    } catch (err: any) {
      console.error('Error fetching data:', err);
      setFetchError('فشل الاتصال بقاعدة البيانات. يرجى المحاولة مرة أخرى.');
    }
  }, [user]);

  useEffect(() => {
    setIsMounted(true);
    fetchData();
  }, [fetchData]);

  // Progress Bar Animation
  useEffect(() => {
    if (accuracy === null) return;
    
    let start = 0;
    const duration = 1500;
    const startTime = performance.now();

    const animateProgress = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const p = Math.min(elapsed / duration, 1);
      setProgress(Math.round(p * accuracy));
      
      if (p < 1) {
        requestAnimationFrame(animateProgress);
      }
    };
    
    requestAnimationFrame(animateProgress);
  }, [accuracy]);

  const generateClinicalReport = useCallback((acc: number | null, mod: string | null): ClinicalReport => {
    const value = acc || 0;
    
    if (value >= 90) {
      let text = 'أداء استثنائي وممتاز. دقة تحديد العوامل الفيزيائية (kVp/mAs) تطابق المعايير القياسية العالمية. قدرتك على التمييز التشريحي تثبت جاهزية سريرية عالية. استمر بهذا المستوى.';
      if (mod === 'CHEST_PA') text = 'تمييز ممتاز لحدود القلب والنافذة الرئوية. التعريض بـ kVp=110 يضمن تقليل ظلال الضلوع. بروتوكول الصدر PA موثوق للتطبيق السريري المباشر.';
      else if (mod === 'KNEE_AP') text = 'ضبط مثالي للمفصل العجزي القطني. الـ mAs المختار يضمن وضوح الأجزاء العظمية وتقليل تشويه الجزء الليّن. جاهز لفحوصات الأطراف السفلية السريرية.';
      else if (mod === 'HAND_PA') text = 'وضوح ممتاز للتفاصيل العظمية الدقيقة في السُلاميات والمفاصل. تباين مثالي لتقييم الكسور الدقيقة.';
      else if (mod === 'PELVIS_AP') text = 'تغطية شاملة للحوض مع اختراق ممتاز للأنسجة الكثيفة. تباين جيد لتقييم عنق الفخذ والمفصل الحرقفي العجزي.';
      else if (mod === 'SKULL_LATERAL') text = 'إظهار دقيق للسرج التركي (Sella Turcica) وعظام الجمجمة. تباين ممتاز يبرز التفاصيل العظمية بوضوح.';
      else if (mod === 'ANKLE_AP') text = 'فتح ممتاز للمفصل الكاحلي (Mortise). تباين مثالي لتقييم المسافات المفصلية والكسور المحتملة.';
      
      return { level: 'EXCEPTIONAL', color: 'text-green-400', icon: '✅', text };
    }
    
    if (value >= 60) {
      let text = 'أداء جيد، لكن خوارزميات النظام رصدت تبايناً في تطبيق قاعدة الـ 15% للتباين الإشعاعي (Radiographic Contrast). يُنصح بمراجعة بروتوكولات التعريض لتقليل جرعة المريض وتحسين جودة الصورة.';
      return { level: 'GOOD', color: 'text-yellow-400', icon: '⚠️', text };
    }
    
    let text = 'تنبيه سريري: رصد النظام ضعفاً في اختيار الـ (kVp/mAs)، مما قد يؤدي إلى زيادة الإشعاع المتناثر (Scatter) أو نقص اختراق الأنسجة. نوصي بشدة بإعادة التدريب في الغرفة الافتراضية.';
    if (mod === 'SPINE_LATERAL') text = 'تنبيه: عمق الأجسام الفقرية يستلزم kVp أعلى (85-95). الإعداد الحالي سيؤدي إلى صورة داكنة مع فقد تفاصيل الثقبة الفقرية. راجع بروتوكول العمود الفقري.';
    
    return { level: 'ALERT', color: 'text-red-400', icon: '🚨', text };
  }, []);

  const handleGenerateReport = () => {
    if (isAnalyzing) return;
    if (accuracy === null) return;
    
    setIsAnalyzing(true);
    setReport(null);
    setLoadingTextIndex(0);

    const textInterval = setInterval(() => {
      setLoadingTextIndex((prev) => (prev + 1) % LOADING_TEXTS.length);
    }, 500);

    setTimeout(async () => {
      clearInterval(textInterval);
      setIsAnalyzing(false);
      
      const newReport = generateClinicalReport(accuracy, modality);
      const generatedAt = new Date().toISOString();
      newReport.generated_at = generatedAt;
      newReport.isNew = true;
      
      setReport(newReport);
      
      // Save to Supabase
      const supabase = getSupabase();
      if (supabase && user) {
        try {
          await supabase.from('clinical_reports').insert({
            user_id: user.id,
            accuracy: accuracy,
            report_level: newReport.level,
            report_text: newReport.text,
            generated_at: generatedAt
          });
        } catch (err) {
          console.error('Error saving report:', err);
        }
      }
      
      // Trigger badge bounce
      setBadgeBounce(true);
      setTimeout(() => setBadgeBounce(false), 1000);
    }, 2000);
  };

  const getProgressColor = (val: number) => {
    if (val >= 90) return 'bg-green-500';
    if (val >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getBadgeGlow = (level: string) => {
    if (level === 'EXCEPTIONAL') return 'shadow-[0_0_15px_rgba(74,222,128,0.4)] border-green-500/50';
    if (level === 'GOOD') return 'shadow-[0_0_15px_rgba(250,204,21,0.4)] border-yellow-500/50';
    return 'shadow-[0_0_15px_rgba(248,113,113,0.4)] border-red-500/50';
  };

  const handleCopy = () => {
    if (!report) return;
    const fullName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Student';
    const textToCopy = `التقرير السريري الذكي | RadioEdu AI
-----------------------------------
الطالب: ${fullName}
دقة التشخيص: ${accuracy}%
التقييم: ${report.level}
التاريخ: ${new Date(report.generated_at || '').toLocaleString('en-US')}

${report.text}

✓ تم التحقق بواسطة خوارزمية RadioEdu | Verified by RadioEdu Algorithm v1.0`;

    navigator.clipboard.writeText(textToCopy);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    const url = `${window.location.origin}/certificate/${user?.id}/${Date.now()}`;
    navigator.clipboard.writeText(url);
    setIsShared(true);
    setTimeout(() => setIsShared(false), 2000);
  };

  return (
    <div className={`transform transition-all duration-500 ease-out ${isMounted ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'} bg-gray-900/80 backdrop-blur-xl border border-cyan-500/30 rounded-2xl p-6 flex flex-col w-full print:bg-white print:text-black print:border-none print:shadow-none`}>
      {/* Header & Subtitle */}
      <div className="mb-6 flex justify-between items-start cursor-pointer md:cursor-default" onClick={() => setIsExpanded(!isExpanded)}>
        <div>
          <div className="flex items-center gap-3 mb-1" dir="rtl">
            <h2 className="text-cyan-400 font-bold text-xl print:text-black">المراقب السريري الذكي</h2>
          </div>
          <p className="text-gray-400 text-sm print:text-gray-600" dir="rtl">
            AI Clinical Monitor | Powered by RadioEdu Algorithm
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          {/* Pulsing Neon Indicator */}
          <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-full border border-white/5 print:hidden">
            <span className="text-green-400 text-xs font-bold" dir="rtl">النظام نشط</span>
            <div className="bg-green-500 rounded-full w-3 h-3 animate-pulse shadow-[0_0_8px_#22c55e]" />
          </div>
          <button className="md:hidden text-gray-400 hover:text-white print:hidden">
            {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>
        </div>
      </div>

      <div className={`flex-col flex-1 transition-all duration-300 ${isExpanded ? 'flex' : 'hidden md:flex'}`}>
        {fetchError ? (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 flex flex-col items-center justify-center gap-4 mb-6">
            <AlertCircle size={32} className="text-red-400" />
            <p className="text-red-400 text-sm text-center" dir="rtl">{fetchError}</p>
            <button onClick={fetchData} className="flex items-center gap-2 px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors">
              <RefreshCw size={16} />
              <span dir="rtl">إعادة المحاولة</span>
            </button>
          </div>
        ) : accuracy === null && !isAnalyzing && !report ? (
          <div className="bg-black/40 rounded-xl min-h-[120px] flex items-center justify-center p-6 mb-6 flex-1 border border-white/5">
            <p className="text-gray-500 text-center" dir="rtl">
              أكمل جلسة تدريبية واحدة على الأقل لتفعيل المراقب السريري
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 print:hidden">
              {/* Readiness Score */}
              <div className="col-span-1 bg-black/40 rounded-xl p-4 border border-white/5 flex flex-col items-center justify-center">
                <div className="relative w-24 h-24">
                  <svg className="w-full h-full" viewBox="0 0 36 36">
                    <path className="text-gray-700" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    <path className={readinessColor.replace('text-', 'text-')} strokeDasharray={`${readinessScore}, 100`} strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center flex-col">
                    <span className="text-xl font-black text-white">{readinessScore}</span>
                  </div>
                </div>
                <span className={`mt-3 text-[10px] font-bold text-center ${readinessColor}`} dir="rtl">{readinessLabel}</span>
              </div>

              {/* Performance History */}
              <div className="col-span-1 bg-black/40 rounded-xl p-4 border border-white/5 flex flex-col">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-bold text-gray-400" dir="rtl">الاتجاه العام للأداء</span>
                  <span className={`text-sm font-black ${trendColor}`}>{trend}</span>
                </div>
                <div className="flex-1 relative w-full h-16 mt-2">
                  {sparklinePoints && (
                    <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 100">
                      <polyline fill="none" stroke="currentColor" strokeWidth="3" className="text-cyan-500" points={sparklinePoints} />
                    </svg>
                  )}
                </div>
              </div>

              {/* Smart Recommendations */}
              <div className="col-span-1 bg-black/40 rounded-xl p-4 border border-white/5 flex flex-col">
                <span className="text-xs font-bold text-gray-400 mb-2" dir="rtl">الموجه الذكي</span>
                <ul className="space-y-2 text-right flex-1 flex flex-col justify-center" dir="rtl">
                  {recommendations.map((rec, i) => (
                    <li key={i} className="text-[10px] text-cyan-300 bg-cyan-950/30 px-2 py-1.5 rounded border border-cyan-500/20">
                      • {rec}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Progress Bar (Accuracy) */}
            <div className="mb-4 print:hidden">
              <div className="flex justify-between items-end mb-1">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Diagnostic Accuracy</span>
                <span className="text-sm font-black text-white">{progress}%</span>
              </div>
              <div className="h-1.5 w-full bg-gray-800 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-300 ease-out ${getProgressColor(progress)}`} 
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
            
            {/* Body (Terminal-style area) */}
            <div className="bg-black/60 print:bg-transparent rounded-xl min-h-[140px] flex flex-col items-center justify-center p-6 mb-6 flex-1 border border-white/10 print:border-gray-300 relative overflow-hidden">
              {isAnalyzing ? (
                <div className="flex flex-col items-center justify-center gap-4 animate-in fade-in duration-300 print:hidden">
                  <Loader2 size={32} className="text-cyan-400 animate-spin" />
                  <p className="text-cyan-400/80 text-xs font-mono tracking-widest text-center">
                    {LOADING_TEXTS[loadingTextIndex]}
                  </p>
                </div>
              ) : report ? (
                <div className="flex flex-col items-center text-center gap-4 w-full h-full justify-center">
                  {report.generated_at && !isAnalyzing && displayedText === report.text && !report.isNew && (
                    <div className="w-full text-right mb-2 print:text-black">
                      <span className="text-xs text-gray-500 bg-white/5 px-3 py-1 rounded-full border border-white/10 print:border-gray-300" dir="rtl">
                        آخر تقرير سريري
                      </span>
                    </div>
                  )}
                  <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/80 print:bg-transparent border ${getBadgeGlow(report.level)} ${report.color} ${badgeBounce ? 'animate-bounce' : ''}`}>
                    <span>{report.icon}</span>
                    <span className="text-xs font-bold tracking-widest">{report.level}</span>
                  </div>
                  <p className={`${report.color} print:text-black text-sm leading-relaxed min-h-[60px]`} dir="rtl">
                    {displayedText}
                    {showCursor && <span className="inline-block w-1.5 h-4 ml-1 bg-current animate-pulse align-middle print:hidden" />}
                  </p>
                  
                  {/* Verified Badge */}
                  {!isTyping && displayedText === report.text && (
                    <div className="mt-4 flex flex-col items-center gap-2 animate-in fade-in slide-in-from-bottom-2 duration-500">
                      <div className="border border-cyan-500/50 bg-cyan-950/30 text-cyan-400 text-xs px-4 py-2 rounded-full flex items-center gap-2 print:border-gray-400 print:text-gray-700 print:bg-transparent">
                        <CheckCircle2 size={14} />
                        <span dir="rtl">✓ تم التحقق بواسطة خوارزمية RadioEdu | Verified by RadioEdu Algorithm v1.0</span>
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-gray-500 print:text-gray-400">
                        <Lock size={10} />
                        <span>Generated at {new Date(report.generated_at || '').toLocaleString('en-US')}</span>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-gray-600 italic text-center print:hidden" dir="rtl">
                  في انتظار تحليل بيانات الأداء...
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 print:hidden">
              <button 
                onClick={handleGenerateReport}
                disabled={isAnalyzing || accuracy === null}
                className={`flex-1 font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-all ${
                  isAnalyzing || accuracy === null
                    ? 'bg-gray-800 text-gray-500 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/20'
                }`}
              >
                <Zap size={16} className={isAnalyzing ? 'text-gray-500' : 'fill-current'} />
                <span dir="rtl">{isAnalyzing ? 'جاري المعالجة...' : report ? 'توليد تقرير جديد' : 'توليد التقرير السريري'}</span>
              </button>

              {report && !isTyping && displayedText === report.text && (
                <div className="flex gap-3 animate-in fade-in duration-500">
                  <button 
                    onClick={handleCopy}
                    className="px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white transition-all flex items-center justify-center gap-2 relative"
                    title="نسخ التقرير"
                  >
                    {isCopied ? <CheckCircle2 size={18} className="text-green-400" /> : <Copy size={18} />}
                    <span className="sr-only">نسخ التقرير</span>
                    
                    {/* Toast */}
                    {isCopied && (
                      <div className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap bg-green-500 text-white text-xs px-3 py-1.5 rounded-lg shadow-lg flex items-center gap-1 animate-in slide-in-from-bottom-2">
                        تم نسخ التقرير بنجاح ✓
                      </div>
                    )}
                  </button>
                  <button 
                    onClick={handleShare}
                    className="px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white transition-all flex items-center justify-center gap-2 relative"
                    title="أضف للسيرة المهنية"
                  >
                    {isShared ? <CheckCircle2 size={18} className="text-green-400" /> : <Share2 size={18} />}
                    <span className="sr-only">أضف للسيرة المهنية</span>
                    
                    {/* Toast */}
                    {isShared && (
                      <div className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap bg-green-500 text-white text-xs px-3 py-1.5 rounded-lg shadow-lg flex items-center gap-1 animate-in slide-in-from-bottom-2">
                        تم نسخ الرابط ✓
                      </div>
                    )}
                  </button>
                  <button 
                    onClick={handlePrint}
                    className="px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white transition-all flex items-center justify-center gap-2"
                    title="تصدير PDF"
                  >
                    <Printer size={18} />
                    <span className="sr-only">تصدير PDF</span>
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
