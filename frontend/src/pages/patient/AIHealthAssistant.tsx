import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { AICitationChip } from '../../components/common/AICitationChip';
import { FileViewer } from '../../components/common/FileViewer';
import { mockChatMessages, mockIngestionJobs } from '../../data/mockData';
import { ChatMessage, AICitation, IngestionJob, AIProcessingState } from '../../types';
import {
  Bot,
  Send,
  Sparkles,
  AlertCircle,
  User,
  FileText,
  CheckCircle2,
  Globe,
  Sliders,
  ShieldAlert,
  HelpCircle,
  ExternalLink,
  History,
  AlertTriangle,
  RotateCw,
  Info,
  Clock,
  Eye,
  ShieldCheck,
} from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { AIService } from '../../services/api';
import { Link } from 'react-router-dom';

export const AIHealthAssistant: React.FC = () => {
  const { user, role } = useAuth();
  const { language, setLanguage } = useLanguage();
  const [messages, setMessages] = useState<ChatMessage[]>(mockChatMessages);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [ingestionJobs, setIngestionJobs] = useState<IngestionJob[]>(mockIngestionJobs);
  const [isJobsModalOpen, setIsJobsModalOpen] = useState(false);
  const [selectedCitation, setSelectedCitation] = useState<AICitation | null>(null);
  const [plainLanguageToggles, setPlainLanguageToggles] = useState<Record<string, boolean>>({});

  const { showToast } = useNotifications();

  const suggestedQueriesByLang = {
    en: [
      'Summarize my latest blood report',
      'What does my serum cholesterol level indicate?',
      'Explain my current prescription dosage',
      'Are my cardiac vitals within reference range?',
    ],
    hi: [
      'मेरी नवीनतम रक्त जांच रिपोर्ट का सारांश दें',
      'मेरे सीरम कोलेस्ट्रॉल स्तर का क्या मतलब है?',
      'दवाओं की खुराक और समय समझाएं',
      'क्या मेरे बायोमार्कर सामान्य सीमा में हैं?',
    ],
    mr: [
      'माझ्या ताज्या रक्त तपासणी अहवालाचा सारांश द्या',
      'माझ्या कोलेस्टेरॉल पातळीचा अर्थ काय आहे?',
      'औषधांचा डोस आणि वेळ समजावून सांगा',
      'माझे सर्व बायोमार्कर्स सामान्य मर्यादेत आहेत का?',
    ],
  };

  const stateColors: Record<AIProcessingState, string> = {
    Queued: 'bg-slate-100 text-slate-700 border-slate-200',
    Processing: 'bg-blue-50 text-blue-700 border-blue-200 animate-pulse',
    Ready: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    'Needs review': 'bg-amber-50 text-amber-800 border-amber-200',
    'Insufficient evidence': 'bg-amber-50 text-amber-800 border-amber-200',
    Restricted: 'bg-rose-50 text-rose-800 border-rose-200',
    Failed: 'bg-rose-50 text-rose-800 border-rose-200',
    Corrected: 'bg-purple-50 text-purple-800 border-purple-200',
    Superseded: 'bg-slate-100 text-slate-500 border-slate-200',
  };

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || inputText;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      language,
    };

    setMessages(prev => [...prev, userMsg]);
    if (!queryText) setInputText('');
    setIsTyping(true);

    try {
      const assistantMsg = await AIService.queryRAGAssistant(textToSend, language, role || 'patient', user?.id || 'usr-001');
      setIsTyping(false);
      setMessages(prev => [...prev, assistantMsg]);
    } catch {
      setIsTyping(false);
      showToast('Error querying clinical RAG pipeline', 'error');
    }
  };

  const togglePlainLanguage = (msgId: string) => {
    setPlainLanguageToggles(prev => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  return (
    <div className="space-y-4 w-full flex flex-col h-[calc(100vh-8.5rem)]">
      <PageHeader
        title="AI Health Assistant"
        subtitle="Ask questions grounded strictly in your verified medical records"
        action={
          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <div className="flex items-center p-1 bg-white border border-borderLight rounded-xl text-xs font-semibold shadow-2xs">
              <Globe className="w-3.5 h-3.5 text-textSecondary ml-1.5 mr-1" />
              {(['en', 'hi', 'mr'] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => {
                    setLanguage(lang);
                    showToast(`Language set to ${lang === 'en' ? 'English' : lang === 'hi' ? 'हिन्दी' : 'मराठी'}`, 'info');
                  }}
                  className={`px-2.5 py-1 rounded-lg transition-all ${language === lang
                    ? 'bg-primary text-white shadow-2xs font-bold'
                    : 'text-textSecondary hover:text-textPrimary'
                    }`}
                >
                  {lang === 'en' ? 'EN' : lang === 'hi' ? 'हिन्दी' : 'मराठी'}
                </button>
              ))}
            </div>

            {/* Ingestion & Processing Status Trigger */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsJobsModalOpen(true)}
              leftIcon={<History className="w-3.5 h-3.5 text-primary" />}
            >
              Document Status ({ingestionJobs.filter(j => j.state === 'Ready').length}/{ingestionJobs.length})
            </Button>
          </div>
        }
      />

      {/* Suggested Quick Prompt Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 hide-scrollbar">
        {suggestedQueriesByLang[language].map((query, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(query)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[13px] font-medium bg-white border border-borderStrong/60 text-textPrimary hover:border-primary hover:bg-primary-50 hover:text-primary whitespace-nowrap shadow-2xs transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-primary flex-shrink-0" />
            <span>{query}</span>
          </button>
        ))}
      </div>

      {/* Main Chat Box */}
      <div className="bg-surface rounded-2xl border-2 border-borderLight shadow-card flex-1 flex flex-col overflow-hidden">
        {/* Chat Conversation Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 !bg-white">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : ''
                }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-sm font-bold shadow-2xs ${msg.sender === 'user'
                  ? 'bg-sky-100 text-sky-800 border border-sky-300'
                  : msg.isEmergencyAlert
                    ? 'bg-emergency text-white animate-pulse'
                    : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  }`}
              >
                {msg.sender === 'user' ? <User className="w-4 h-4" /> : msg.isEmergencyAlert ? <ShieldAlert className="w-4 h-4" /> : <Bot className="w-5 h-5" />}
              </div>

              <div
                className={`max-w-[85%] sm:max-w-2xl rounded-[22px] p-4 sm:p-5 space-y-3 shadow-card overflow-hidden ${msg.sender === 'user'
                  ? 'bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] text-white rounded-br-[4px] border-2 border-[#0369A1]'
                  : msg.isEmergencyAlert
                    ? 'bg-rose-50 text-rose-950 border-2 border-rose-500 rounded-bl-[4px]'
                    : 'bg-gradient-to-br from-[#DCFCE7] via-[#D1FAE5] to-[#A7F3D0] text-[#052E16] border-2 border-[#16A34A] rounded-bl-[4px]'
                  }`}
              >
                {/* AI Label Header: Distinct Light Tinted Bar + Larger Title than Body */}
                {msg.sender === 'assistant' ? (
                  <div className="flex items-center justify-between gap-3 -mx-4 -mt-4 sm:-mx-5 sm:-mt-5 px-4 sm:px-5 py-3 mb-1 bg-[#16A34A]/15 border-b border-[#16A34A]/25">
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2.5 w-2.5 flex-shrink-0">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-600 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-600" />
                      </span>
                      <span className="text-[15.5px] sm:text-base font-bold text-emerald-950 tracking-tight">
                        AAROVYA Health Assistant
                      </span>
                    </div>
                    {msg.citations && msg.citations.length > 0 && (
                      <span className="text-xs text-emerald-900 bg-white px-2.5 py-0.5 rounded-full font-semibold border border-emerald-300 flex-shrink-0">
                        Verified Records
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3 -mx-4 -mt-4 sm:-mx-5 sm:-mt-5 px-4 sm:px-5 py-2.5 mb-1 bg-white/15 border-b border-white/25">
                    <span className="text-[15px] font-bold text-white">You</span>
                    <span className="text-xs font-medium text-sky-100">{msg.timestamp}</span>
                  </div>
                )}

                {/* Main Message Body: Identical readable 15px font size for both User and Assistant */}
                <p className="text-[15px] leading-[1.6] font-normal">{msg.content}</p>

                {/* Emergency Critical Banner if acute symptoms */}
                {msg.isEmergencyAlert && (
                  <div className="p-3 bg-white rounded-xl border border-rose-300 space-y-2">
                    <div className="flex items-center gap-2 text-rose-700 font-extrabold text-xs">
                      <ShieldAlert className="w-4 h-4" />
                      <span>Immediate Emergency Actions:</span>
                    </div>
                    <p className="text-[11px] text-slate-700">
                      Call National Medical Emergency (108 / 112) or reach your nearest emergency department immediately.
                    </p>
                    <div className="pt-1 flex gap-2">
                      <Link to="/patient/emergency-profile" className="inline-flex items-center gap-1 px-3 py-1 bg-rose-600 text-white rounded-lg text-[11px] font-bold">
                        <span>Open Emergency SOS QR</span>
                      </Link>
                    </div>
                  </div>
                )}

                {/* Plain Language Explanation Toggle (Task 4) */}
                {msg.plainLanguageExplanation && (
                  <div className="pt-1">
                    <button
                      onClick={() => togglePlainLanguage(msg.id)}
                      className="text-[11px] font-bold text-primary hover:underline flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{plainLanguageToggles[msg.id] ? 'Hide Plain-Language Explanation' : 'Explain in Simple Terms'}</span>
                    </button>
                    {plainLanguageToggles[msg.id] && (
                      <div className="mt-1.5 p-3 rounded-xl bg-white border border-primary/20 text-slate-800 text-xs italic">
                        {msg.plainLanguageExplanation}
                      </div>
                    )}
                  </div>
                )}

                {/* Structured Report Analysis Table if available */}
                {msg.reportAnalysis && (
                  <div className="mt-2 bg-background p-4 rounded-xl border border-borderLight space-y-2.5 text-textPrimary">
                    <div className="font-semibold text-[14px] border-b border-borderLight pb-2 flex items-center justify-between gap-2">
                      <span>{msg.reportAnalysis.testName}</span>
                      <span className="text-emerald-800 font-semibold bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full text-xs">
                        Reference Summary
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {msg.reportAnalysis.highlights.map((h, i) => (
                        <div key={i} className="flex items-center justify-between py-1 text-[13.5px] border-b border-slate-200/60 last:border-b-0">
                          <span className="font-medium text-textSecondary">{h.parameter}</span>
                          <strong className="text-textPrimary">{h.result}</strong>
                        </div>
                      ))}
                    </div>

                    <p className="text-xs text-textSecondary pt-1">
                      {msg.reportAnalysis.summary}
                    </p>
                  </div>
                )}

                {/* Grounded Citation Chips linking to documents (Task 4) */}
                {msg.citations && msg.citations.length > 0 && (
                  <div className="pt-2 border-t border-slate-200/60 space-y-1.5">
                    <span className="text-[10px] font-bold text-textSecondary uppercase tracking-wider block">
                      Grounded In Verified Records:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.citations.map((c, i) => (
                        <AICitationChip
                          key={i}
                          sourceName={`${c.documentTitle} (v${c.version}, p.${c.pageNumber})`}
                          confidence={c.confidence}
                          onClick={() => setSelectedCitation(c)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Insufficient Evidence Notice if applicable (Task 4 & 6) */}
                {msg.hasInsufficientEvidence && (
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <span>Uncertainty Guardrail: AI strictly refrains from guessing or fabricating absent medical details.</span>
                  </div>
                )}

                <div
                  className={`text-xs mt-1 text-right ${msg.sender === 'user' ? 'text-sky-700 font-medium' : 'text-textMuted'
                    }`}
                >
                  {msg.timestamp}
                </div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-2 text-sm text-textSecondary animate-pulse">
              <Bot className="w-4 h-4 text-primary animate-bounce" />
              <span>AAROVYA Health Assistant is reviewing your records...</span>
            </div>
          )}
        </div>

        {/* Safety Disclaimer Bar (Task 6) */}
        <div className="px-4 py-2 bg-slate-50 border-t border-borderLight text-[11px] text-textSecondary flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 truncate">
            <Info className="w-3.5 h-3.5 text-primary flex-shrink-0" />
            <span className="truncate">
              AAROVYA AI provides verified summaries only. Never substitute AI output for certified physician medical advice or prescription alteration.
            </span>
          </div>
          <Link to="/patient/settings" className="text-primary font-bold hover:underline whitespace-nowrap text-[10px]">
            Safety Guardrails
          </Link>
        </div>

        {/* Chat Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-3 sm:p-4 bg-white border-t border-borderLight flex items-center gap-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              language === 'hi'
                ? 'अपने स्वास्थ्य रिकॉर्ड या रिपोर्ट के बारे में पूछें...'
                : language === 'mr'
                  ? 'तुमच्या आरोग्य अहवाल किंवा औषधांबद्दल विचारा...'
                  : 'Ask about your verified health records, lab reports, or prescriptions...'
            }
            className="flex-1 px-4 py-2.5 text-xs sm:text-sm bg-slate-50 border border-borderLight rounded-xl text-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={!inputText.trim() || isTyping}
            leftIcon={<Send className="w-4 h-4" />}
          >
            Ask
          </Button>
        </form>
      </div>

      {/* Ingestion & Processing Status Drawer / Modal (Task 1 & Task 5) */}
      <Modal isOpen={isJobsModalOpen} onClose={() => setIsJobsModalOpen(false)} title="Document Ingestion & AI Processing States" maxWidth="2xl">
        <div className="space-y-4 text-xs">
          <p className="text-textSecondary leading-relaxed">
            Real-time pipeline states of documents ingested from your Health Locker into the neural vector index. Never fabricated.
          </p>

          <div className="space-y-2 max-h-80 overflow-y-auto">
            {ingestionJobs.map((job) => (
              <div key={job.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2 truncate">
                    <strong className="text-navy truncate">{job.documentTitle}</strong>
                    <span className="text-[10px] bg-slate-200 text-slate-800 px-1.5 py-0.2 rounded font-semibold">
                      v{job.version}
                    </span>
                  </div>
                  <p className="text-[11px] text-textSecondary">
                    {job.classification} · {job.sourceInstitution} · {job.chunksCount} Chunks ({job.tokensCount} tokens)
                  </p>
                  {job.errorMessage && (
                    <p className="text-[10px] text-rose-600 font-semibold">{job.errorMessage}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${stateColors[job.state]}`}>
                    {job.state}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 flex justify-end">
            <Button variant="outline" size="sm" onClick={() => setIsJobsModalOpen(false)}>
              Close
            </Button>
          </div>
        </div>
      </Modal>

      {/* Citation File Preview Modal (Task 4) */}
      {selectedCitation && (
        <FileViewer
          isOpen={!!selectedCitation}
          onClose={() => setSelectedCitation(null)}
          fileName={`${selectedCitation.documentTitle} (v${selectedCitation.version})`}
          fileUrl={selectedCitation.fileUrl}
          fileType="pdf"
          verifiedStatus={`Cited in Section: ${selectedCitation.sectionName} (Confidence: ${selectedCitation.confidence}%)`}
        />
      )}
    </div>
  );
};
