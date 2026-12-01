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
import { AIService } from '../../services/api';
import { Link } from 'react-router-dom';

export const AIHealthAssistant: React.FC = () => {
  const { user, role } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>(mockChatMessages);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [language, setLanguage] = useState<'en' | 'hi' | 'mr'>('en');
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
      const assistantMsg = await AIService.queryRAGAssistant(textToSend, language, role, user?.id || 'usr-001');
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
        title="AI Clinical Assistant"
        subtitle="Consent-aware neural RAG assistant grounded strictly in your verified medical records"
        action={
          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <div className="flex items-center p-1 bg-white border border-borderLight rounded-xl text-xs font-bold shadow-xs">
              <Globe className="w-3.5 h-3.5 text-textSecondary ml-1.5 mr-1" />
              {(['en', 'hi', 'mr'] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => {
                    setLanguage(lang);
                    showToast(`AI Language set to ${lang === 'en' ? 'English' : lang === 'hi' ? 'हिन्दी' : 'मराठी'}`, 'info');
                  }}
                  className={`px-2 py-1 rounded-lg transition-all ${
                    language === lang
                      ? 'bg-primary text-white shadow-xs font-extrabold'
                      : 'text-textSecondary hover:text-navy'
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
              Document States ({ingestionJobs.filter(j => j.state === 'Ready').length}/{ingestionJobs.length})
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
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white border border-borderLight text-navy hover:border-primary hover:text-primary whitespace-nowrap shadow-xs transition-colors"
          >
            <Sparkles className="w-3 h-3 text-primary flex-shrink-0" />
            <span>{query}</span>
          </button>
        ))}
      </div>

      {/* Main Chat Box */}
      <div className="bg-white rounded-3xl border border-borderLight shadow-card flex-1 flex flex-col overflow-hidden">
        {/* Chat Conversation Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${
                msg.sender === 'user' ? 'flex-row-reverse' : ''
              }`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                  msg.sender === 'user'
                    ? 'bg-primary text-white'
                    : msg.isEmergencyAlert
                    ? 'bg-rose-600 text-white animate-pulse'
                    : 'bg-blue-100 text-primary border border-blue-200'
                }`}
              >
                {msg.sender === 'user' ? <User className="w-4 h-4" /> : msg.isEmergencyAlert ? <ShieldAlert className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-[85%] sm:max-w-2xl rounded-2xl p-4 text-xs space-y-2.5 leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-primary text-white rounded-tr-none'
                    : msg.isEmergencyAlert
                    ? 'bg-rose-50 text-rose-950 border-2 border-rose-500 rounded-tl-none shadow-md'
                    : 'bg-slate-50 text-navy border border-slate-200 rounded-tl-none'
                }`}
              >
                {/* AI Label Header */}
                {msg.sender === 'assistant' && (
                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-200/60 text-[10px] text-textSecondary font-semibold">
                    <span className="flex items-center gap-1 text-primary">
                      <Sparkles className="w-3 h-3" />
                      <span>AAROVYA Neural RAG Grounding</span>
                    </span>
                    {msg.citations && msg.citations.length > 0 && (
                      <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded font-bold border border-emerald-200">
                        ABDM Verified Excerpt
                      </span>
                    )}
                  </div>
                )}

                {/* Main Message Body */}
                <p className="text-xs sm:text-[13px]">{msg.content}</p>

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
                  <div className="mt-2 bg-white p-3.5 rounded-xl border border-slate-200 space-y-2 text-navy">
                    <div className="font-bold text-xs border-b pb-1 flex items-center justify-between">
                      <span>{msg.reportAnalysis.testName}</span>
                      <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded text-[10px]">
                        Normal Physiological Range
                      </span>
                    </div>

                    <div className="space-y-1">
                      {msg.reportAnalysis.highlights.map((h, i) => (
                        <div key={i} className="flex items-center justify-between py-0.5 text-[11px]">
                          <span className="font-medium text-textSecondary">{h.parameter}:</span>
                          <strong className="text-navy">{h.result}</strong>
                        </div>
                      ))}
                    </div>

                    <p className="text-[11px] text-textSecondary pt-1 border-t border-slate-100 italic">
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
                  className={`text-[10px] mt-1 text-right ${
                    msg.sender === 'user' ? 'text-blue-100' : 'text-textSecondary'
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-2 text-xs text-textSecondary animate-pulse">
              <Bot className="w-4 h-4 text-primary animate-bounce" />
              <span>AAROVYA Neural RAG is retrieving and verifying clinical context...</span>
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
