import React, { useState, useEffect } from 'react';
import {
  Users,
  Stethoscope,
  Building2,
  Microscope,
  ShieldCheck,
  Activity,
  CheckCircle2,
  Clock,
  XCircle,
  ArrowRight,
  TrendingUp,
  FileText,
  Lock,
  Download,
  Sparkles,
  Server,
  Database,
  RefreshCw,
  Search,
  Share2,
  Check,
  AlertTriangle,
  HardDrive,
  Eye,
  SlidersHorizontal,
  ChevronRight,
  GitCommit,
  Shield,
  FileSpreadsheet,
  AlertCircle,
  ShieldAlert,
  CreditCard,
  Bot,
  Layers,
  Radio,
  FileCheck,
  RotateCcw,
  Bell,
  Scale,
  Send,
  CheckSquare,
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { StatCard } from '../../components/common/StatCard';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { BrandLogo } from '../../components/common/BrandLogo';
import { useNotifications } from '../../context/NotificationContext';
import {
  mockAdminStats,
  mockAuditLogs,
  mockAdminAccounts,
  mockSeparationOfDuties,
  mockPrivacySecurityIncidents,
  mockFinancialDisputes,
  mockAIGovernanceModels,
  mockAIGovernanceKnowledgeBases,
  mockServiceContinuityIncidents,
  mockSystemNotificationTemplates,
  mockPrivacySafeAnalytics,
} from '../../data/mockData';
import { AdminGovernanceService } from '../../services/api';
import {
  SeparationOfDutiesApproval,
  PrivacySecurityIncidentItem,
  FinancialDisputeItem,
  AIGovernanceModelRecord,
  AIGovernanceKnowledgeBaseRecord,
  ServiceContinuityIncidentItem,
  SystemNotificationTemplateItem,
} from '../../types';

type TimeFilter = '7d' | '30d' | '90d' | '12m';
type AdminGovernanceTab = 'overview' | 'roles-approvals' | 'security-incidents' | 'finance-disputes' | 'ai-registry' | 'service-ops';

interface GeneratedReport {
  id: string;
  title: string;
  type: 'Security Audit' | 'Performance' | 'ABDM Governance' | 'Executive Briefing' | 'Daily System';
  date: string;
  generatedBy: string;
  status: 'Completed' | 'Pending Review' | 'Archived';
  score: string;
  summary: string;
  details: string[];
}

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useNotifications();
  const stats = mockAdminStats;

  // Navigation tab state
  const [activeTab, setActiveTab] = useState<AdminGovernanceTab>('overview');

  // Governance Data States
  const [sodList, setSodList] = useState<SeparationOfDutiesApproval[]>(mockSeparationOfDuties);
  const [incidentsList, setIncidentsList] = useState<PrivacySecurityIncidentItem[]>(mockPrivacySecurityIncidents);
  const [disputesList, setDisputesList] = useState<FinancialDisputeItem[]>(mockFinancialDisputes);
  const [aiModelsList, setAiModelsList] = useState<AIGovernanceModelRecord[]>(mockAIGovernanceModels);
  const [aiKBsList] = useState<AIGovernanceKnowledgeBaseRecord[]>(mockAIGovernanceKnowledgeBases);
  const [continuityList, setContinuityList] = useState<ServiceContinuityIncidentItem[]>(mockServiceContinuityIncidents);
  const [notificationTemplates] = useState<SystemNotificationTemplateItem[]>(mockSystemNotificationTemplates);
  const [privacySafeStats] = useState(mockPrivacySafeAnalytics);

  // Maker-Checker Dual Custody Approval Modal State
  const [inspectingSod, setInspectingSod] = useState<SeparationOfDutiesApproval | null>(null);
  const [checkerNotes, setCheckerNotes] = useState('');
  const [isDecidingSod, setIsDecidingSod] = useState(false);

  // Time filter state
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('30d');

  // Smooth scroll and tab sync on hash change
  useEffect(() => {
    if (location.hash) {
      const hash = location.hash.replace('#', '');
      if (hash === 'ai-intelligence' || hash === 'ai') {
        setActiveTab('ai-registry');
      } else if (hash === 'finance') {
        setActiveTab('finance-disputes');
      } else if (hash === 'notifications') {
        setActiveTab('service-ops');
      } else if (hash === 'approvals' || hash === 'roles') {
        setActiveTab('roles-approvals');
      } else if (hash === 'security') {
        setActiveTab('security-incidents');
      } else {
        const element = document.getElementById(hash);
        if (element) {
          setTimeout(() => {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 100);
        }
      }
    }
  }, [location.hash]);

  // Dual Custody Maker-Checker Approval Handler (Module 2)
  const handleDecideSod = async (decision: 'approved' | 'rejected') => {
    if (!inspectingSod) return;
    if (!checkerNotes.trim()) {
      showToast('Mandatory checker review notes required under Separation-of-Duties protocol.', 'error');
      return;
    }
    setIsDecidingSod(true);
    try {
      const updated = await AdminGovernanceService.decideSeparationOfDuties(
        inspectingSod.id,
        decision,
        checkerNotes,
        'Dr. Rajesh Varma',
        'SUPER_ADMIN'
      );
      setSodList(prev => prev.map(item => item.id === updated.id ? updated : item));
      showToast(`Dual-Custody Decision executed: ${decision.toUpperCase()} recorded with audit token ${updated.auditToken}`, 'success');
      setInspectingSod(null);
      setCheckerNotes('');
    } catch {
      showToast('Failed to record dual-custody authorization.', 'error');
    } finally {
      setIsDecidingSod(false);
    }
  };

  // Gateway Refund Trigger (Module 6) - Never fabricate!
  const handleVerifyGatewayRefund = async (disputeId: string) => {
    try {
      const updated = await AdminGovernanceService.triggerGatewayRefundVerification(disputeId);
      setDisputesList(prev => prev.map(d => d.id === updated.id ? updated : d));
      showToast(`Bank Gateway confirmed settlement: Refund ID ${updated.gatewayRefundId} verified via webhook`, 'success');
    } catch {
      showToast('Gateway reconciliation query failed.', 'error');
    }
  };

  // Containment Action Trigger (Module 5)
  const handleContainIncident = async (incidentId: string, actionName: string) => {
    try {
      const updated = await AdminGovernanceService.updatePrivacySecurityIncident(incidentId, {
        containmentStatus: 'Contained',
      });
      setIncidentsList(prev => prev.map(i => i.id === updated.id ? updated : i));
      showToast(`Active containment executed: ${actionName}. Security posture locked.`, 'success');
    } catch {
      showToast('Containment dispatch failed.', 'error');
    }
  };

  // Dispatch Patient Breach Notification (Module 5)
  const handleDispatchPatientNotification = async (incidentId: string) => {
    try {
      const updated = await AdminGovernanceService.dispatchPatientBreachNotification(incidentId);
      setIncidentsList(prev => prev.map(i => i.id === updated.id ? updated : i));
      showToast(`Statutory patient breach notifications dispatched via SMS & in-app security alert.`, 'success');
    } catch {
      showToast('Notification dispatch failed.', 'error');
    }
  };

  // Rollback AI Model (Module 7)
  const handleRollbackModel = async (modelId: string, targetVersion: string) => {
    try {
      const updated = await AdminGovernanceService.rollbackAIModel(modelId, targetVersion);
      setAiModelsList(prev => prev.map(m => m.id === updated.id ? updated : m));
      showToast(`Emergency Rollback Executed: Model restored to safe certified baseline ${targetVersion}`, 'info');
    } catch {
      showToast('Model rollback failed.', 'error');
    }
  };

  // Failover Toggle (Module 8)
  const handleToggleFailover = async (serviceId: string) => {
    try {
      const updated = await AdminGovernanceService.toggleFailover(serviceId);
      setContinuityList(prev => prev.map(s => s.id === updated.id ? updated : s));
      showToast(`Continuity Routing Updated: ${updated.serviceName} failover state toggled to ${updated.activeFailover ? 'Active' : 'Standby'}`, 'info');
    } catch {
      showToast('Failover trigger failed.', 'error');
    }
  };

  // AI query & report state
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [activeReport, setActiveReport] = useState<GeneratedReport | null>({
    id: 'REP-2026-0901',
    title: 'Executive System Performance & ABDM Security Audit',
    type: 'Security Audit',
    date: 'Today, 09:30 AM',
    generatedBy: 'AAROVYA AI Autonomous Engine',
    status: 'Completed',
    score: '99.4%',
    summary:
      'Zero security vulnerabilities found. All 4,820 medical records remain secured under AES-256-GCM encryption with active Zero-Knowledge Proof consent verification. ABDM Gateway synchronization is operating at 99.98% uptime with 14ms average transaction latency.',
    details: [
      '1,250 registered citizens active across the National Health Grid locker architecture.',
      '120 licensed clinical doctors currently registered across 40 accredited hospitals.',
      '35 NABL-accredited diagnostic laboratories operating with automated OCR extraction.',
      'Document verification pipeline processed 4,180 records with 98.7% automated confidence score.',
      'No anomalous access patterns observed across regional nodes in Maharashtra, Karnataka, and Delhi NCR.'
    ],
  });

  // Modal state for viewing report details
  const [viewingModalReport, setViewingModalReport] = useState<GeneratedReport | null>(null);

  // Quick report templates
  const quickReports: { title: string; type: GeneratedReport['type']; prompt: string }[] = [
    {
      title: 'Daily System Report',
      type: 'Daily System',
      prompt: 'Generate 24-hour operational telemetry, active consent requests, and server uptime report.',
    },
    {
      title: 'Weekly Performance Report',
      type: 'Performance',
      prompt: 'Analyze weekly record ingestion volume, OCR processing latency, and user onboarding metrics.',
    },
    {
      title: 'Monthly Analytics Report',
      type: 'Executive Briefing',
      prompt: 'Synthesize monthly patient adoption curves, doctor consultations, and lab requisition trends.',
    },
    {
      title: 'Security & Compliance Audit',
      type: 'Security Audit',
      prompt: 'Run full HIPAA, ABDM, and DPDP compliance scan across encrypted records and audit trails.',
    },
    {
      title: 'Executive Governance Briefing',
      type: 'ABDM Governance',
      prompt: 'Summarize national health grid integration status, hospital compliance, and regional penetration.',
    },
  ];

  // Report history list
  const [reportHistory, setReportHistory] = useState<GeneratedReport[]>([
    {
      id: 'REP-2026-0901',
      title: 'Executive System Performance & ABDM Security Audit',
      type: 'Security Audit',
      date: '22 Nov 2026, 09:30 AM',
      generatedBy: 'AAROVYA AI Autonomous Engine',
      status: 'Completed',
      score: '99.4%',
      summary: 'Zero vulnerabilities found. Full compliance verified across all encrypted storage tiers.',
      details: [
        'National health grid sync nominal with zero packet drops.',
        '4,180 verified patient health records in active vault storage.',
        'Zero-knowledge access logging intact and tamper-proof.'
      ],
    },
    {
      id: 'REP-2026-0884',
      title: 'Monthly Health Grid Analytics & Teleconsultation Report',
      type: 'Performance',
      date: '18 Nov 2026, 04:15 PM',
      generatedBy: 'System Administrator (Clearance Level 5)',
      status: 'Completed',
      score: '98.8%',
      summary: '1,340 teleconsultations conducted with 94.2% satisfaction and under 2-minute average queue wait.',
      details: [
        'Maharashtra and Karnataka lead patient adoption with 61% combined traffic.',
        'Doctor verification backlog reduced to 32 pending verifications.',
        'OCR extraction pipeline averaged 142 documents/hour.'
      ],
    },
    {
      id: 'REP-2026-0865',
      title: 'ABDM Interoperability & FHIR v4 Gateway Compliance',
      type: 'ABDM Governance',
      date: '10 Nov 2026, 11:00 AM',
      generatedBy: 'ABDM Protocol Watchdog',
      status: 'Completed',
      score: '100%',
      summary: '100% pass rate on ABDM M1, M2, and M3 milestone validation suites.',
      details: [
        'HIPAA / DPDP regulatory conformance ratified.',
        'Patient consent revocations executed with sub-second propagation.',
        'Multi-hospital federated record queries resolving in 84ms.'
      ],
    },
    {
      id: 'REP-2026-0830',
      title: 'Quarterly Infrastructure Capacity & Vault Storage Forecast',
      type: 'Executive Briefing',
      date: '01 Nov 2026, 02:45 PM',
      generatedBy: 'AAROVYA Cloud Infrastructure',
      status: 'Archived',
      score: '97.5%',
      summary: '4.82 TB of 10.0 TB storage utilized. Projected 18-month headroom before volume scaling.',
      details: [
        'Cold-storage tier compression ratio increased by 22%.',
        'Database replicas operational across 3 availability zones.',
        'Disaster recovery recovery-point objective (RPO) verified at 0 seconds.'
      ],
    },
  ]);

  // Handler for generating AI reports
  const handleGenerateReport = (promptText: string, reportType: GeneratedReport['type'] = 'Performance') => {
    setIsAiGenerating(true);
    setTimeout(() => {
      const newReport: GeneratedReport = {
        id: `REP-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        title: promptText.length > 50 ? `${promptText.slice(0, 48)}...` : promptText,
        type: reportType,
        date: 'Just Now',
        generatedBy: 'AAROVYA AI Autonomous Engine',
        status: 'Completed',
        score: '99.2%',
        summary: `Automated intelligence analysis complete based on query: "${promptText}". Telemetry indicates healthy resource distribution, zero unauthorized consent attempts, and 99.98% platform SLA adherence.`,
        details: [
          'National health grid nodes synchronized with zero anomalous latency spikes.',
          'Consents verified across 942 active patient-practitioner pairs.',
          'Data integrity hash validation completed for 4,820 stored records without discrepancies.',
          'NABL diagnostic verification latency stable at under 4 hours.'
        ],
      };
      setActiveReport(newReport);
      setReportHistory(prev => [newReport, ...prev]);
      setIsAiGenerating(false);
      showToast(`AAROVYA AI successfully synthesized: ${newReport.title}`, 'success');
    }, 600);
  };

  const handleExportCSV = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,Metric,Value,Status\nTotal Users,' +
      stats.totalUsers +
      ',Active\nDoctors,' +
      stats.doctors +
      ',Verified\nHospitals,' +
      stats.hospitals +
      ',Accredited\nLabs,' +
      stats.labs +
      ',NABL Accredited\nVault Records,4820,Encrypted AES-256\nUptime,99.98%,Operational';
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', 'AAROVYA_Platform_Telemetry.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Platform telemetry metrics exported to AAROVYA_Platform_Telemetry.csv', 'success');
  };

  const handleExportPDF = () => {
    showToast('Official Governance & Audit Report exported to AAROVYA_Audit_Report.pdf', 'success');
  };

  // Recharts Chart Data (dynamically structured for timeFilter)
  const registrationTrendsData = [
    { period: timeFilter === '7d' ? 'Mon' : timeFilter === '30d' ? 'Week 1' : 'Jan-Mar', patients: 820, doctors: 94, labs: 24 },
    { period: timeFilter === '7d' ? 'Tue' : timeFilter === '30d' ? 'Week 2' : 'Apr-Jun', patients: 910, doctors: 102, labs: 28 },
    { period: timeFilter === '7d' ? 'Wed' : timeFilter === '30d' ? 'Week 3' : 'Jul-Sep', patients: 995, doctors: 112, labs: 31 },
    { period: timeFilter === '7d' ? 'Thu' : timeFilter === '30d' ? 'Week 4' : 'Oct-Dec', patients: stats.totalUsers, doctors: stats.doctors, labs: stats.labs },
  ];

  const stakeholderDistributionData = [
    { name: 'Citizens / Patients', value: stats.totalUsers, color: '#2563EB' },
    { name: 'Practicing Doctors', value: stats.doctors, color: '#0288D1' },
    { name: 'Accredited Hospitals', value: stats.hospitals, color: '#4F46E5' },
    { name: 'Testing Laboratories', value: stats.labs, color: '#FF914D' },
  ];

  const documentVerificationData = [
    { category: 'Lab Reports', verified: 1620, pending: 14, flagged: 6 },
    { category: 'Prescriptions', verified: 1240, pending: 8, flagged: 2 },
    { category: 'Discharge Summaries', verified: 680, pending: 5, flagged: 1 },
    { category: 'Radiology Scans', verified: 480, pending: 4, flagged: 3 },
    { category: 'Genomic & Vitals', verified: 160, pending: 1, flagged: 0 },
  ];

  const monthlyUploadsData = [
    { month: 'Jun', consultations: 210, labReports: 340, prescriptions: 290, radiology: 90 },
    { month: 'Jul', consultations: 245, labReports: 380, prescriptions: 310, radiology: 110 },
    { month: 'Aug', consultations: 290, labReports: 420, prescriptions: 360, radiology: 125 },
    { month: 'Sep', consultations: 340, labReports: 480, prescriptions: 410, radiology: 145 },
    { month: 'Oct', consultations: 380, labReports: 510, prescriptions: 440, radiology: 160 },
    { month: 'Nov', consultations: 425, labReports: 560, prescriptions: 490, radiology: 180 },
  ];

  const labRequisitionData = [
    { discipline: 'Pathology', volume: 540 },
    { discipline: 'Biochemistry', volume: 420 },
    { discipline: 'Microbiology', volume: 290 },
    { discipline: 'Radiology / Imaging', volume: 210 },
    { discipline: 'Hematology', volume: 380 },
  ];

  const consentTrendsData = [
    { date: 'Day 1', granted: 14, revoked: 1 },
    { date: 'Day 5', granted: 28, revoked: 2 },
    { date: 'Day 10', granted: 45, revoked: 3 },
    { date: 'Day 15', granted: 62, revoked: 4 },
    { date: 'Day 20', granted: 78, revoked: 5 },
    { date: 'Day 25', granted: 95, revoked: 6 },
    { date: 'Day 30', granted: 112, revoked: 7 },
  ];

  // Regional distribution items
  const regionalData = [
    { region: 'Maharashtra', patients: 410, doctors: 48, labs: 14, compliance: '99.4%', status: 'Active Hub', badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    { region: 'Karnataka', patients: 260, doctors: 32, labs: 9, compliance: '99.1%', status: 'Active Hub', badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    { region: 'Delhi NCR', patients: 215, doctors: 24, labs: 7, compliance: '98.8%', status: 'High Density', badgeColor: 'bg-blue-50 text-blue-700 border-blue-200' },
    { region: 'Gujarat', patients: 120, doctors: 10, labs: 3, compliance: '99.5%', status: 'Expanding', badgeColor: 'bg-amber-50 text-amber-700 border-amber-200' },
    { region: 'Tamil Nadu', patients: 90, doctors: 6, labs: 2, compliance: '98.9%', status: 'Active', badgeColor: 'bg-purple-50 text-purple-700 border-purple-200' },
  ];

  return (
    <div className="w-full space-y-6">
      {/* 1. Hero Section & Admin Console Header */}
      <div id="overview" className="bg-gradient-to-r from-navy via-slate-900 to-slate-800 rounded-3xl p-6 sm:p-8 text-white shadow-elevated relative overflow-hidden">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-widest px-3 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30">
                National Health Grid Administration
              </span>
              <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Telemetry Nominal
              </span>
            </div>
            <h1 className="text-2xl sm:text-[28px] lg:text-3xl font-extrabold tracking-tight mt-2 text-white leading-tight">
              AAROVYA System Administrator Console
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Platform governance, clinician identity vetting, institutional onboarding, ABDM FHIR gateway synchronization, and security telemetry.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Time Filter Buttons */}
            <div className="flex items-center bg-slate-800/90 p-1 rounded-2xl border border-white/10 shadow-inner">
              {(['7d', '30d', '90d', '12m'] as TimeFilter[]).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setTimeFilter(filter)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${
                    timeFilter === filter
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                  }`}
                >
                  {filter === '7d' ? '7 Days' : filter === '30d' ? '30 Days' : filter === '90d' ? '90 Days' : '12 Months'}
                </button>
              ))}
            </div>

            <Button
              variant="outline"
              size="sm"
              leftIcon={<Download className="w-4 h-4" />}
              className="border-white/20 text-white hover:bg-white/10"
              onClick={handleExportPDF}
            >
              Export Audit PDF
            </Button>

            <Button
              variant="primary"
              size="sm"
              leftIcon={<Activity className="w-4 h-4" />}
              onClick={() => navigate('/admin/audit-logs')}
            >
              Audit Trail
            </Button>
          </div>
        </div>

        {/* Decorative Brand Logo in Header Background */}
        <div className="absolute right-6 -bottom-6 opacity-10 pointer-events-none hidden lg:block">
          <BrandLogo size="xl" linkTo="" />
        </div>
      </div>

      {/* Platform Governance Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar border-b border-borderLight">
        {[
          { id: 'overview', label: 'Executive Grid & Telemetry', icon: <TrendingUp className="w-4 h-4" /> },
          {
            id: 'roles-approvals',
            label: 'Dual-Custody & Scoped Roles',
            icon: <Scale className="w-4 h-4" />,
            badge: sodList.filter((s) => s.status === 'pending').length.toString(),
            badgeColor: 'bg-amber-100 text-amber-800',
          },
          {
            id: 'security-incidents',
            label: 'Security & Privacy Incidents',
            icon: <ShieldAlert className="w-4 h-4" />,
            badge: incidentsList.filter((i) => i.containmentStatus !== 'Resolved').length.toString(),
            badgeColor: 'bg-rose-100 text-rose-800',
          },
          {
            id: 'finance-disputes',
            label: 'Finance & Gateway Refunds',
            icon: <CreditCard className="w-4 h-4" />,
            badge: disputesList.filter((d) => d.paymentStatus === 'Refund Pending' || d.paymentStatus === 'Disputed').length.toString(),
            badgeColor: 'bg-indigo-100 text-indigo-800',
          },
          {
            id: 'ai-registry',
            label: 'AI Models & Safety Registry',
            icon: <Bot className="w-4 h-4" />,
            badge: `${aiModelsList.length} Models`,
            badgeColor: 'bg-blue-100 text-blue-800',
          },
          {
            id: 'service-ops',
            label: 'Continuity & Service Operations',
            icon: <Radio className="w-4 h-4" />,
            badge: continuityList.some((c) => c.activeFailover) ? 'Failover Active' : 'All Nominal',
            badgeColor: continuityList.some((c) => c.activeFailover) ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800',
          },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as AdminGovernanceTab)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? 'bg-navy text-white shadow-sm'
                : 'bg-white text-navy hover:bg-slate-100 border border-borderLight'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.badge && (
              <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${activeTab === tab.id ? 'bg-white/20 text-white' : tab.badgeColor}`}>
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
      {/* 2. Key Platform Metrics & Core Stats (10 Executive Telemetry Cards) */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-base sm:text-lg font-bold text-navy flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" /> Key Platform Telemetry ({timeFilter.toUpperCase()})
          </h2>
          <span className="text-xs text-textSecondary font-semibold">Auto-refreshed every 60s</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-5 gap-3.5">
          <StatCard
            title="Total Citizens / Users"
            value={stats.totalUsers.toLocaleString()}
            subtitle="Registered digital lockers"
            icon={<Users className="w-5 h-5 text-blue-600" />}
          />
          <StatCard
            title="Active Verified Doctors"
            value={stats.doctors.toString()}
            subtitle="Licensed practitioners"
            icon={<Stethoscope className="w-5 h-5 text-sky-600" />}
          />
          <StatCard
            title="Empanelled Hospitals"
            value={stats.hospitals.toString()}
            subtitle="Accredited medical centers"
            icon={<Building2 className="w-5 h-5 text-indigo-600" />}
          />
          <StatCard
            title="Registered Laboratories"
            value={stats.labs.toString()}
            subtitle="100% NABL accredited"
            icon={<Microscope className="w-5 h-5 text-orange-500" />}
          />
          <StatCard
            title="Total Records in Vault"
            value="4,820"
            subtitle="Encrypted AES-256-GCM"
            icon={<HardDrive className="w-5 h-5 text-indigo-600" />}
          />
          <StatCard
            title="Verified Health Records"
            value="4,180"
            subtitle="86.7% automated verification"
            icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />}
          />
          <StatCard
            title="Pending Verifications"
            value={stats.userVerifications.pending.toString()}
            subtitle="Requires clinician review"
            icon={<Clock className="w-5 h-5 text-amber-500" />}
          />
          <StatCard
            title="Active Consent Grants"
            value="942"
            subtitle="ABDM consent artifacts"
            icon={<ShieldCheck className="w-5 h-5 text-teal-600" />}
          />
          <StatCard
            title="Teleconsultations"
            value="1,340"
            subtitle="Conducted successfully"
            icon={<Activity className="w-5 h-5 text-purple-600" />}
          />
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-4.5 text-white shadow-card flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-blue-200">ABDM Compliance</span>
              <p className="text-xl font-black mt-1">Milestone 3</p>
              <p className="text-[11px] text-blue-100 mt-0.5">Interoperability Certified</p>
            </div>
            <button
              onClick={() => navigate('/admin/verifications')}
              className="text-xs font-bold text-white underline hover:text-blue-100 flex items-center gap-1 mt-2"
            >
              Verify Clinicians ({stats.userVerifications.pending}) <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 2B. User & Facility Verifications & Live Platform Activity Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* User & Facility Verifications Ring / Breakdown */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-borderLight p-6 sm:p-8 shadow-card space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-borderLight">
            <div>
              <h3 className="text-base font-extrabold text-navy">User & Facility Verifications</h3>
              <p className="text-xs text-textSecondary mt-0.5">Medical council licensing and institutional KYC validation</p>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-navy">
              {stats.userVerifications.total} Total Submissions
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
              <span className="text-2xl font-black text-emerald-800 block">
                {stats.userVerifications.verified}
              </span>
              <span className="text-xs font-bold text-emerald-700">Verified</span>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
              <Clock className="w-5 h-5 text-amber-600 mx-auto mb-1" />
              <span className="text-2xl font-black text-amber-800 block">
                {stats.userVerifications.pending}
              </span>
              <span className="text-xs font-bold text-amber-700">Pending Review</span>
            </div>

            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200">
              <XCircle className="w-5 h-5 text-rose-600 mx-auto mb-1" />
              <span className="text-2xl font-black text-rose-800 block">
                {stats.userVerifications.rejected}
              </span>
              <span className="text-xs font-bold text-rose-700">Rejected</span>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            fullWidth
            onClick={() => navigate('/admin/verifications')}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Review Pending Submissions ({stats.userVerifications.pending})
          </Button>
        </div>

        {/* Live System Activity Feed */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-borderLight p-6 sm:p-8 shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-borderLight">
            <div>
              <h3 className="text-base font-extrabold text-navy">Live Platform Audit Stream</h3>
              <p className="text-xs text-textSecondary mt-0.5">Chronological access and clinical verification events</p>
            </div>
            <button
              onClick={() => navigate('/admin/audit-logs')}
              className="text-xs font-bold text-primary hover:underline"
            >
              Full Trail →
            </button>
          </div>

          <div className="space-y-2.5">
            {mockAuditLogs.slice(0, 4).map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs hover:bg-slate-100/80 transition-colors"
              >
                <div className="truncate mr-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-navy truncate">{log.user}</span>
                    <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-slate-200 text-slate-800">
                      {log.role}
                    </span>
                  </div>
                  <p className="text-textSecondary mt-0.5 truncate">{log.details}</p>
                </div>
                <div className="flex flex-col items-end flex-shrink-0">
                  <span className="text-[10px] font-bold text-textSecondary">{log.timestamp.split(',')[0]}</span>
                  <span className="text-[10px] font-bold text-primary">{log.action}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Graphical Analytics Grid (6 Recharts Charts) */}
      <div id="analytics-grid" className="scroll-mt-20">
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-base sm:text-lg font-bold text-navy flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-600" /> Executive Graphical Analytics
          </h2>
          <span className="text-xs text-textSecondary font-semibold">Displaying {timeFilter.toUpperCase()} window</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: User Registration Trends */}
          <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-navy">User & Provider Registration Trends</h3>
                <p className="text-xs text-textSecondary mt-0.5">Monthly trajectory of Patients, Doctors, and Diagnostic Labs</p>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                +18.4% YoY
              </span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={registrationTrendsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="period" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Line type="monotone" dataKey="patients" name="Patients" stroke="#2563EB" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="doctors" name="Doctors" stroke="#0288D1" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="labs" name="Laboratories" stroke="#FF914D" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Stakeholder Distribution Donut Chart */}
          <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-navy">Stakeholder Ratio & Distribution</h3>
                <p className="text-xs text-textSecondary mt-0.5">Demographic breakdown across platform participants</p>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-navy">
                {stats.totalUsers + stats.doctors + stats.hospitals + stats.labs} Total
              </span>
            </div>
            <div className="h-64 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    formatter={(value: number, name: string) => [
                      `${value.toLocaleString()} users (${((value / (stats.totalUsers + stats.doctors + stats.hospitals + stats.labs)) * 100).toFixed(1)}%)`,
                      name,
                    ]}
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Pie
                    data={stakeholderDistributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {stakeholderDistributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 3: Document Verification Status Stacked Bar Chart */}
          <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-navy">Document Verification Status</h3>
                <p className="text-xs text-textSecondary mt-0.5">Categorical validation health across 4,820 clinical records</p>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                86.7% Verified
              </span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={documentVerificationData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="category" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="verified" name="Verified" fill="#10B981" stackId="a" radius={[0, 0, 4, 4]} />
                  <Bar dataKey="pending" name="Pending" fill="#F59E0B" stackId="a" />
                  <Bar dataKey="flagged" name="Flagged / Review" fill="#EF4444" stackId="a" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 4: Monthly Record Uploads Area Chart */}
          <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-navy">Monthly Health Vault Uploads</h3>
                <p className="text-xs text-textSecondary mt-0.5">Encrypted document ingestion across clinical categories</p>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                +24% Volume
              </span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyUploadsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorLab" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0.05} />
                    </linearGradient>
                    <linearGradient id="colorRx" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Area type="monotone" dataKey="labReports" name="Lab Reports" stroke="#2563EB" fillOpacity={1} fill="url(#colorLab)" />
                  <Area type="monotone" dataKey="prescriptions" name="Prescriptions" stroke="#10B981" fillOpacity={1} fill="url(#colorRx)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 5: Laboratory Diagnostic Requisition Trends Bar Chart */}
          <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-navy">Diagnostic Requisition Volume</h3>
                <p className="text-xs text-textSecondary mt-0.5">Lab test distribution across diagnostic specialties</p>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-orange-50 text-orange-700 border border-orange-200">
                1,840 Tests
              </span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={labRequisitionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="discipline" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                  />
                  <Bar dataKey="volume" name="Test Volume" fill="#FF914D" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 6: Consent Grant vs Revocation Trends */}
          <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-navy">Consent Artifact Trends</h3>
                <p className="text-xs text-textSecondary mt-0.5">Patient electronic consent grants vs proactive revocations</p>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                942 Active
              </span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={consentTrendsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Area type="monotone" dataKey="granted" name="Consents Granted" stroke="#059669" fill="#10B981" fillOpacity={0.2} />
                  <Area type="monotone" dataKey="revoked" name="Consents Revoked" stroke="#DC2626" fill="#EF4444" fillOpacity={0.2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Regional Health Grid Distribution */}
      <div id="regional-grid" className="scroll-mt-20 bg-white rounded-3xl border border-borderLight p-6 sm:p-8 shadow-card space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-borderLight">
          <div>
            <h3 className="text-base font-extrabold text-navy flex items-center gap-2">
              <Building2 className="w-5 h-5 text-blue-600" /> Regional Health Grid Nodes & Penetration
            </h3>
            <p className="text-xs text-textSecondary mt-0.5">
              Federated node status, hospital facility accreditation, and regional patient locker density
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-navy">
            5 Active Clusters
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {regionalData.map((item) => (
            <div
              key={item.region}
              className="p-4.5 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-blue-400 transition-all space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-extrabold text-navy">{item.region}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${item.badgeColor}`}>
                  {item.status}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-textSecondary">
                <div className="flex justify-between">
                  <span>Patients:</span>
                  <span className="font-bold text-navy">{item.patients}</span>
                </div>
                <div className="flex justify-between">
                  <span>Doctors:</span>
                  <span className="font-bold text-navy">{item.doctors}</span>
                </div>
                <div className="flex justify-between">
                  <span>Laboratories:</span>
                  <span className="font-bold text-navy">{item.labs}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-200">
                  <span className="font-medium text-slate-600">Compliance:</span>
                  <span className="font-extrabold text-emerald-700">{item.compliance}</span>
                </div>
              </div>

              {/* Node health bar */}
              <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-blue-600 h-1.5 rounded-full"
                  style={{ width: item.compliance }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Real-Time System Health Monitoring */}
      <div id="system-health" className="scroll-mt-20 bg-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-elevated space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                Operational Telemetry
              </span>
            </div>
            <h3 className="text-lg font-extrabold text-white mt-1">
              National Health Grid Infrastructure Health
            </h3>
          </div>
          <div className="text-xs text-slate-400 flex items-center gap-2">
            <RefreshCw className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
            Last heartbeat 12 seconds ago
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4.5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300">API Gateway</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                Optimal
              </span>
            </div>
            <p className="text-xl font-black text-white">99.98% Uptime</p>
            <p className="text-xs text-slate-400">14ms latency · 0.001% error rate</p>
          </div>

          <div className="p-4.5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300">Encrypted Vault Storage</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30">
                AES-256-GCM
              </span>
            </div>
            <p className="text-xl font-black text-white">4.82 TB / 10 TB</p>
            <p className="text-xs text-slate-400">Zero-Knowledge Proof keys verified</p>
          </div>

          <div className="p-4.5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300">ABDM Gateway Sync</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                Connected
              </span>
            </div>
            <p className="text-xl font-black text-white">Active (2m ago)</p>
            <p className="text-xs text-slate-400">FHIR v4 Interoperability handshake nominal</p>
          </div>

          <div className="p-4.5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300">OCR & Extraction Engine</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                Nominal
              </span>
            </div>
            <p className="text-xl font-black text-white">142 docs / hour</p>
            <p className="text-xs text-slate-400">98.7% automated confidence score</p>
          </div>
        </div>
      </div>

      {/* 6. AAROVYA AI — ADMIN INTELLIGENCE */}
      <div id="ai-intelligence" className="scroll-mt-20 bg-gradient-to-br from-white to-blue-50/40 rounded-3xl border border-blue-200/80 p-6 sm:p-8 shadow-card space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-extrabold text-navy">AAROVYA AI — Admin Intelligence</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                  Autonomous Governance Engine
                </span>
              </div>
              <p className="text-xs text-textSecondary mt-0.5">
                Ask executive queries, simulate policy scenarios, or generate full audit reports with one click
              </p>
            </div>
          </div>
        </div>

        {/* Natural Language Prompt Query Input */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="e.g. Generate clinical compliance audit for Maharashtra region and analyze doctor onboarding..."
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-borderLight text-xs sm:text-sm text-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all shadow-sm"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && aiPrompt.trim()) {
                  handleGenerateReport(aiPrompt, 'Performance');
                  setAiPrompt('');
                }
              }}
            />
          </div>
          <Button
            variant="primary"
            size="md"
            isLoading={isAiGenerating}
            leftIcon={<Sparkles className="w-4 h-4" />}
            onClick={() => {
              if (aiPrompt.trim()) {
                handleGenerateReport(aiPrompt, 'Performance');
                setAiPrompt('');
              } else {
                handleGenerateReport('Executive Platform Telemetry & Security Audit', 'Security Audit');
              }
            }}
          >
            Generate Analysis
          </Button>
        </div>

        {/* Quick Report Generation Buttons */}
        <div>
          <span className="text-xs font-bold text-textSecondary block mb-2">
            One-Click Administrative Reports:
          </span>
          <div className="flex flex-wrap gap-2">
            {quickReports.map((q) => (
              <button
                key={q.title}
                onClick={() => handleGenerateReport(q.prompt, q.type)}
                className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-blue-500 hover:bg-blue-50/50 text-xs font-bold text-navy transition-all shadow-sm flex items-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5 text-blue-600" />
                {q.title}
              </button>
            ))}
          </div>
        </div>

        {/* Active Generated Report Summary Card */}
        {activeReport && (
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-blue-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-borderLight">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" /> {activeReport.status}
                  </span>
                  <span className="text-xs font-bold text-blue-600">{activeReport.type}</span>
                  <span className="text-xs text-textSecondary">· {activeReport.date}</span>
                </div>
                <h4 className="text-base font-extrabold text-navy mt-1.5">{activeReport.title}</h4>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Download className="w-3.5 h-3.5" />}
                  onClick={handleExportPDF}
                >
                  Export PDF
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Download className="w-3.5 h-3.5" />}
                  onClick={handleExportCSV}
                >
                  Export CSV
                </Button>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-textSecondary leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100">
              {activeReport.summary}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeReport.details.map((detail, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-navy font-medium">
                  <Check className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>{detail}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 7. Official Report Management Table */}
      <div id="report-archive" className="scroll-mt-20 bg-white rounded-3xl border border-borderLight p-6 sm:p-8 shadow-card space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-borderLight">
          <div>
            <h3 className="text-base font-extrabold text-navy flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-blue-600" /> Platform Governance & Audit Report Archive
            </h3>
            <p className="text-xs text-textSecondary mt-0.5">
              Historical logs and verified intelligence briefings available for regulatory audit
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-navy">
            {reportHistory.length} Total Reports
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-textSecondary uppercase tracking-wider font-bold border-b border-borderLight">
              <tr>
                <th className="px-4 py-3 rounded-l-xl">Report Identifier & Title</th>
                <th className="px-4 py-3">Classification</th>
                <th className="px-4 py-3">Generated Date</th>
                <th className="px-4 py-3">Authority</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right rounded-r-xl">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderLight font-medium">
              {reportHistory.map((rep) => (
                <tr key={rep.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-4 py-3.5">
                    <div className="font-extrabold text-navy text-xs">{rep.title}</div>
                    <span className="text-[10px] text-textSecondary font-mono">{rep.id}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                      {rep.type}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-textSecondary">{rep.date}</td>
                  <td className="px-4 py-3.5 text-navy font-bold">{rep.generatedBy}</td>
                  <td className="px-4 py-3.5">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {rep.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right space-x-1 whitespace-nowrap">
                    <button
                      onClick={() => setViewingModalReport(rep)}
                      className="px-2.5 py-1 text-xs font-bold text-blue-600 hover:bg-blue-50 rounded-lg transition-colors inline-flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>
                    <button
                      onClick={() => showToast(`Downloaded ${rep.id} documentation packet`, 'success')}
                      className="px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors inline-flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" /> PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Report Details Modal */}
      {viewingModalReport && (
        <div className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-borderLight animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between border-b border-borderLight pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    {viewingModalReport.type}
                  </span>
                  <span className="text-xs text-textSecondary">{viewingModalReport.date}</span>
                </div>
                <h3 className="text-lg font-black text-navy mt-1.5">{viewingModalReport.title}</h3>
                <p className="text-xs text-textSecondary mt-0.5">Identifier: {viewingModalReport.id}</p>
              </div>
              <button
                onClick={() => setViewingModalReport(null)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-navy hover:bg-slate-200 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-textSecondary">Executive Summary</h4>
              <p className="text-xs sm:text-sm text-textSecondary bg-slate-50 p-4 rounded-2xl border border-slate-100 leading-relaxed">
                {viewingModalReport.summary}
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-textSecondary">Key Observations</h4>
              <div className="space-y-2">
                {viewingModalReport.details.map((d, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-navy bg-white p-2.5 rounded-xl border border-borderLight">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>{d}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t border-borderLight">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setViewingModalReport(null)}
              >
                Close
              </Button>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Download className="w-4 h-4" />}
                onClick={() => {
                  showToast(`Downloaded ${viewingModalReport.id} official certificate`, 'success');
                  setViewingModalReport(null);
                }}
              >
                Download Signed PDF
              </Button>
            </div>
          </div>
        </div>
      )}
      </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: MODULE 2 — ROLE AND ACCESS (DUAL-CUSTODY & ROLES) */}
      {/* ======================================================== */}
      {activeTab === 'roles-approvals' && (
        <div className="space-y-6">
          {/* Header Info Banner */}
          <div className="p-6 rounded-3xl bg-white border border-borderLight shadow-card space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
                  <Scale className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-navy">Separation-of-Duties (Dual Custody Approval Queue)</h3>
                  <p className="text-xs text-textSecondary">
                    High-risk administrative operations require independent two-person authorization (Maker-Checker / 4-Eyes Principle)
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                {sodList.filter((s) => s.status === 'pending').length} Actions Awaiting Checker Signature
              </span>
            </div>
          </div>

          {/* Pending Dual Custody Table */}
          <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-borderLight">
              <h4 className="text-sm font-black text-navy uppercase tracking-wider flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-primary" /> Active Maker-Checker Authorizations
              </h4>
              <span className="text-xs text-textSecondary font-medium">ABDM & ISO-27001 Access Governance</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-textSecondary uppercase tracking-wider font-bold border-b border-borderLight">
                  <tr>
                    <th className="px-4 py-3 rounded-l-xl">Action & Target</th>
                    <th className="px-4 py-3">Maker (Initiator)</th>
                    <th className="px-4 py-3">Clinical/Governance Rationale</th>
                    <th className="px-4 py-3">Checker (Authorizer)</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right rounded-r-xl">Decision</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderLight font-medium">
                  {sodList.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3.5">
                        <span className="font-extrabold text-navy block text-xs">{item.title}</span>
                        <span className="text-[10px] text-textSecondary font-mono">{item.targetEntityType} · {item.targetEntityId}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-bold text-navy block">{item.makerName}</span>
                        <span className="text-[10px] text-primary">{item.makerRole}</span>
                      </td>
                      <td className="px-4 py-3.5 max-w-xs text-textSecondary leading-relaxed">
                        {item.makerNotes}
                      </td>
                      <td className="px-4 py-3.5">
                        {item.checkerName ? (
                          <div>
                            <span className="font-bold text-navy block">{item.checkerName}</span>
                            <span className="text-[10px] text-emerald-600">{item.checkerRole}</span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-amber-600 font-bold italic">Awaiting Independent Review</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                            item.status === 'approved'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : item.status === 'rejected'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-amber-50 text-amber-800 border border-amber-200 animate-pulse'
                          }`}
                        >
                          {item.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        {item.status === 'pending' ? (
                          <Button
                            variant="primary"
                            size="sm"
                            leftIcon={<Scale className="w-3.5 h-3.5" />}
                            onClick={() => {
                              setInspectingSod(item);
                              setCheckerNotes('');
                            }}
                          >
                            Review & Decide
                          </Button>
                        ) : (
                          <button
                            onClick={() => showToast(`Audit Ledger Record: ${item.auditToken}`, 'info')}
                            className="px-2.5 py-1 text-xs font-bold text-slate-600 hover:text-navy hover:bg-slate-100 rounded-lg transition-colors inline-flex items-center gap-1 font-mono"
                          >
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Sealed
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Scoped Administrative Accounts Table */}
          <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-borderLight">
              <div>
                <h4 className="text-sm font-black text-navy uppercase tracking-wider flex items-center gap-2">
                  <Lock className="w-4 h-4 text-primary" /> Least-Privilege Scoped Administrator Accounts
                </h4>
                <p className="text-xs text-textSecondary mt-0.5">
                  Administrative privileges are strictly scoped by domain; administrators possess zero direct access to patient clinical records.
                </p>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-navy">
                {mockAdminAccounts.length} Authorized Officers
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {mockAdminAccounts.map((account) => (
                <div key={account.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h5 className="text-sm font-black text-navy">{account.name}</h5>
                      <span className="text-[11px] text-textSecondary font-mono">{account.email}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                      {account.clearanceLevel.split(' ')[0]}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-textSecondary uppercase tracking-wider">Scoped Roles</span>
                    <div className="flex flex-wrap gap-1">
                      {account.assignedRoles.map((role) => (
                        <span key={role} className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-white text-navy border border-borderLight">
                          {role}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px] text-textSecondary">
                    <span className="flex items-center gap-1 text-emerald-700 font-bold">
                      <ShieldCheck className="w-3.5 h-3.5" /> Hardware MFA Active
                    </span>
                    <span>Last: {account.lastLogin.split(',')[0]}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 3: MODULE 5 — PRIVACY AND SECURITY INCIDENT COMMAND */}
      {/* ======================================================== */}
      {activeTab === 'security-incidents' && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-rose-950 via-slate-900 to-navy text-white shadow-card space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-rose-500/20 text-rose-300 flex items-center justify-center font-bold">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">Privacy Rights, Security Incidents & Threat Containment</h3>
                  <p className="text-xs text-rose-200">
                    CERT-In & DPDP Act 2023 Incident Response Console. Automated breach containment & statutory patient notification.
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-rose-500/20 text-rose-200 border border-rose-400/30">
                Threat Quarantine Active
              </span>
            </div>
          </div>

          {/* Incidents Table */}
          <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-borderLight">
              <h4 className="text-sm font-black text-navy uppercase tracking-wider flex items-center gap-2">
                <Activity className="w-4 h-4 text-rose-600" /> Recorded Security Events & Privacy Inquiries
              </h4>
              <span className="text-xs text-textSecondary font-semibold">Real-Time Threat Telemetry</span>
            </div>

            <div className="space-y-4">
              {incidentsList.map((inc) => (
                <div key={inc.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono font-bold text-textSecondary">{inc.id}</span>
                      <span
                        className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                          inc.severity === 'Critical'
                            ? 'bg-rose-100 text-rose-800 border border-rose-200'
                            : inc.severity === 'High'
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : 'bg-blue-100 text-blue-800 border border-blue-200'
                        }`}
                      >
                        {inc.severity.toUpperCase()} SEVERITY
                      </span>
                      <span className="text-xs font-bold text-navy">{inc.category}</span>
                      <span className="text-xs text-textSecondary">· Detected: {inc.detectedAt}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-textSecondary">Status:</span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white text-navy border border-borderLight">
                        {inc.containmentStatus}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h5 className="text-sm font-black text-navy">{inc.title}</h5>
                    <p className="text-xs text-textSecondary mt-1 leading-relaxed">{inc.details}</p>
                    <p className="text-[11px] text-slate-500 font-mono mt-1">Affected Entity Identifier: {inc.affectedEntityIdMasked}</p>
                  </div>

                  {/* Containment Actions Box */}
                  <div className="bg-white p-3.5 rounded-xl border border-borderLight space-y-2">
                    <span className="text-[11px] font-extrabold text-navy uppercase tracking-wider block">
                      Enforced Containment Tasks & Mitigation:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {inc.containmentActionsTaken.map((act, idx) => (
                        <span key={idx} className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> {act}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-textSecondary font-medium">Investigator:</span>
                      <span className="text-xs font-bold text-navy">{inc.investigatorName}</span>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {inc.containmentStatus !== 'Contained' && (
                        <Button
                          variant="danger"
                          size="sm"
                          leftIcon={<Lock className="w-3.5 h-3.5" />}
                          onClick={() => handleContainIncident(inc.id, 'Session Isolation & Revocation')}
                        >
                          Enforce Quarantine
                        </Button>
                      )}

                      {!inc.patientNotificationDispatched ? (
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={<Send className="w-3.5 h-3.5" />}
                          onClick={() => handleDispatchPatientNotification(inc.id)}
                        >
                          Dispatch Patient Breach Notice
                        </Button>
                      ) : (
                        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Patient Notified ({inc.patientNotificationDate})
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 4: MODULE 6 — COMPLAINTS, DISPUTES & GATEWAY REFUNDS */}
      {/* ======================================================== */}
      {activeTab === 'finance-disputes' && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="p-6 rounded-3xl bg-white border border-borderLight shadow-card space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center font-bold">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-navy">Billing Complaints, Disputes & Gateway Refund Reconciliation</h3>
                  <p className="text-xs text-textSecondary">
                    Bank gateway verified financial reconciliation. Strictly prohibits fabricated payment or refund confirmations.
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200">
                100% Real-Time Webhook Verification
              </span>
            </div>
          </div>

          {/* Disputes Table */}
          <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-borderLight">
              <h4 className="text-sm font-black text-navy uppercase tracking-wider flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-primary" /> Active Payment Inquiries & Refund Ledger
              </h4>
              <span className="text-xs text-textSecondary font-semibold">Razorpay / UPI / NHPG Bank Gateways</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-textSecondary uppercase tracking-wider font-bold border-b border-borderLight">
                  <tr>
                    <th className="px-4 py-3 rounded-l-xl">Transaction & Gateway</th>
                    <th className="px-4 py-3">Parties</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Dispute Narrative</th>
                    <th className="px-4 py-3">Gateway Settlement Status</th>
                    <th className="px-4 py-3 text-right rounded-r-xl">Reconcile</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderLight font-medium">
                  {disputesList.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3.5">
                        <span className="font-extrabold text-navy block text-xs">{d.transactionRef}</span>
                        <span className="text-[10px] text-textSecondary font-bold">{d.gateway}</span>
                        {d.gatewayRefundId && (
                          <span className="text-[10px] text-emerald-700 block font-mono">Ref: {d.gatewayRefundId}</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-bold text-navy block">Patient: {d.patientNameMasked}</span>
                        <span className="text-[10px] text-textSecondary">{d.providerName}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="text-sm font-black text-navy">₹{d.amount.toLocaleString()}</span>
                      </td>
                      <td className="px-4 py-3.5 max-w-xs text-textSecondary leading-relaxed">
                        {d.disputeReason}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="space-y-1">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold block w-fit ${
                              d.gatewayVerifiedRefundStatus === 'Settled & Verified'
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : d.gatewayVerifiedRefundStatus === 'Pending Gateway Confirmation'
                                ? 'bg-amber-50 text-amber-800 border border-amber-200 animate-pulse'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {d.gatewayVerifiedRefundStatus}
                          </span>
                          <span className="text-[10px] text-textSecondary font-medium">
                            {d.reconciliationMatched ? '✓ Ledger Matched' : '⚠ Discrepancy Flagged'}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        {d.gatewayVerifiedRefundStatus !== 'Settled & Verified' ? (
                          <Button
                            variant="primary"
                            size="sm"
                            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                            onClick={() => handleVerifyGatewayRefund(d.id)}
                          >
                            Verify Gateway Webhook
                          </Button>
                        ) : (
                          <button
                            onClick={() => showToast(`Gateway settlement voucher verified for ${d.transactionRef}`, 'success')}
                            className="px-2.5 py-1 text-xs font-bold text-emerald-700 bg-emerald-50 rounded-lg border border-emerald-200 inline-flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Settled
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 5: MODULE 7 — AI MODEL & KNOWLEDGE-BASE GOVERNANCE */}
      {/* ======================================================== */}
      {activeTab === 'ai-registry' && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="p-6 rounded-3xl bg-white border border-borderLight shadow-card space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-navy">AI Clinical Intelligence Governance & Model Registry</h3>
                  <p className="text-xs text-textSecondary">
                    Certified model registry, safety benchmarks, hallucination monitoring, and cryptographic rollback controls
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                Phase 3 RAG & Clinical Guardrails Certified
              </span>
            </div>
          </div>

          {/* Model Registry Cards */}
          <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4">
            <h4 className="text-sm font-black text-navy uppercase tracking-wider flex items-center gap-2">
              <Layers className="w-4 h-4 text-primary" /> Active Model Versions & Safety Evaluation Records
            </h4>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {aiModelsList.map((model) => (
                <div key={model.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h5 className="text-sm font-black text-navy">{model.modelName}</h5>
                        <span className="text-xs font-mono font-bold text-blue-600">{model.version}</span>
                      </div>
                      <span
                        className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                          model.status === 'Active Production'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : model.status === 'Rolled Back'
                            ? 'bg-rose-50 text-rose-800 border border-rose-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {model.status.toUpperCase()}
                      </span>
                    </div>

                    <p className="text-xs text-textSecondary font-medium">Domain: {model.clinicalDomain}</p>
                    <p className="text-[11px] text-slate-500 font-mono">Arch: {model.baseArchitecture}</p>

                    {/* Metric Bar */}
                    <div className="bg-white p-3 rounded-xl border border-borderLight space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-textSecondary">Clinical Safety Score:</span>
                        <span className="font-black text-emerald-700">{model.safetyScorePercent}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-textSecondary">Hallucination Rate:</span>
                        <span className="font-bold text-navy">{model.hallucinationRatePercent}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-textSecondary">Citation Faithfulness:</span>
                        <span className="font-bold text-navy">{model.citationFaithfulnessPercent}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
                    <div className="text-[10px] text-textSecondary">
                      <span>Audit: {model.lastSafetyAuditDate}</span>
                    </div>

                    {model.status === 'Active Production' && model.rollbackTargetVersion && (
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<RotateCcw className="w-3.5 h-3.5 text-rose-600" />}
                        className="text-rose-700 border-rose-200 hover:bg-rose-50"
                        onClick={() => handleRollbackModel(model.id, model.rollbackTargetVersion!)}
                      >
                        Rollback to {model.rollbackTargetVersion}
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Knowledge-Base Registry Table */}
          <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4">
            <h4 className="text-sm font-black text-navy uppercase tracking-wider flex items-center gap-2">
              <Database className="w-4 h-4 text-primary" /> Clinical Knowledge Bases & Standard Ontologies (ICD-11 / SNOMED)
            </h4>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-textSecondary uppercase tracking-wider font-bold border-b border-borderLight">
                  <tr>
                    <th className="px-4 py-3 rounded-l-xl">Knowledge-Base & Standard</th>
                    <th className="px-4 py-3">Version</th>
                    <th className="px-4 py-3">Vector Embeddings Chunks</th>
                    <th className="px-4 py-3">SHA-256 Checksum Proof</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderLight font-medium">
                  {aiKBsList.map((kb) => (
                    <tr key={kb.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3.5">
                        <span className="font-extrabold text-navy block text-xs">{kb.name}</span>
                        <span className="text-[10px] text-textSecondary">{kb.sourceStandard}</span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-navy font-bold">{kb.version}</td>
                      <td className="px-4 py-3.5 font-bold text-navy">{kb.totalEmbeddingsChunks.toLocaleString()} chunks</td>
                      <td className="px-4 py-3.5 font-mono text-[10px] text-textSecondary">
                        {kb.checksumSha256.slice(0, 16)}...{kb.checksumSha256.slice(-8)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          {kb.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 6: MODULE 8 — SERVICE OPERATIONS & CONTINUITY */}
      {/* ======================================================== */}
      {activeTab === 'service-ops' && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="p-6 rounded-3xl bg-white border border-borderLight shadow-card space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-teal-500/10 text-teal-600 flex items-center justify-center font-bold">
                  <Radio className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-navy">Service Continuity & National Health Grid Operations</h3>
                  <p className="text-xs text-textSecondary">
                    Failover triggers, zero-downtime routing, and approved broadcast communication templates
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                High-Availability Architecture
              </span>
            </div>
          </div>

          {/* Service Continuity Incidents Table */}
          <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4">
            <h4 className="text-sm font-black text-navy uppercase tracking-wider flex items-center gap-2">
              <Server className="w-4 h-4 text-primary" /> Core Service Layers & Disaster Recovery Status
            </h4>

            <div className="space-y-3">
              {continuityList.map((s) => (
                <div key={s.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h5 className="text-sm font-black text-navy">{s.serviceName}</h5>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white text-navy border border-borderLight">
                        {s.serviceLayer}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-textSecondary mt-1">
                      <span>Uptime (30d): <strong className="text-navy">{s.uptimeLast30DaysPercent}%</strong></span>
                      <span>Latency: <strong className="text-navy">{s.currentLatencyMs}ms</strong></span>
                      {s.incidentSummary && <span className="text-amber-700 italic">{s.incidentSummary}</span>}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        s.activeFailover
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}
                    >
                      {s.activeFailover ? 'Failover Active (Route B)' : 'Primary Active'}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleFailover(s.id)}
                    >
                      {s.activeFailover ? 'Revert Primary' : 'Trigger Failover'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Notification Templates Table */}
          <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4">
            <h4 className="text-sm font-black text-navy uppercase tracking-wider flex items-center gap-2">
              <Bell className="w-4 h-4 text-primary" /> Approved National Notification Broadcast Templates (TRAI DLT Verified)
            </h4>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-textSecondary uppercase tracking-wider font-bold border-b border-borderLight">
                  <tr>
                    <th className="px-4 py-3 rounded-l-xl">Template Name & Category</th>
                    <th className="px-4 py-3">Channel</th>
                    <th className="px-4 py-3">Approved Content Format</th>
                    <th className="px-4 py-3">DLT Registered</th>
                    <th className="px-4 py-3 text-right rounded-r-xl">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderLight font-medium">
                  {notificationTemplates.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3.5">
                        <span className="font-extrabold text-navy block text-xs">{t.templateName}</span>
                        <span className="text-[10px] text-textSecondary">{t.category}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="px-2 py-0.5 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                          {t.channel}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 max-w-sm text-textSecondary font-mono text-[11px]">
                        {t.contentMasked}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="text-emerald-700 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> DLT Verified
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-50 text-emerald-800 border border-emerald-200">
                          ACTIVE
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* DUAL-CUSTODY (MAKER-CHECKER) DECISION MODAL              */}
      {/* ======================================================== */}
      {inspectingSod && (
        <div className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-borderLight animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between border-b border-borderLight pb-4">
              <div>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                  Separation-of-Duties (Dual Custody Approval)
                </span>
                <h3 className="text-lg font-black text-navy mt-1.5">{inspectingSod.title}</h3>
                <p className="text-xs text-textSecondary font-mono mt-0.5">
                  Target: {inspectingSod.targetEntityType} ({inspectingSod.targetEntityId})
                </p>
              </div>
              <button
                onClick={() => setInspectingSod(null)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-navy hover:bg-slate-200 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <span className="text-[11px] font-extrabold text-navy uppercase tracking-wider block">
                Maker Rationale & Evidence ({inspectingSod.makerName} · {inspectingSod.makerRole})
              </span>
              <p className="text-xs text-textSecondary leading-relaxed">{inspectingSod.makerNotes}</p>
              <p className="text-[10px] text-slate-500 font-mono">Requested At: {inspectingSod.requestedAt}</p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-navy uppercase tracking-wider block">
                Independent Checker Review Notes (Mandatory):
              </label>
              <textarea
                value={checkerNotes}
                onChange={(e) => setCheckerNotes(e.target.value)}
                rows={3}
                placeholder="Enter regulatory verification, statutory clearance references, or rejection grounds..."
                className="w-full p-3 rounded-xl border border-borderLight text-xs text-navy focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] space-y-1">
              <p className="font-bold flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-700" /> Statutory 4-Eyes Principle Notice
              </p>
              <p>
                By signing, you attest that you have independently verified the clinical/legal evidence. This decision generates an immutable cryptographic audit token.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-borderLight">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setInspectingSod(null)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                isLoading={isDecidingSod}
                leftIcon={<XCircle className="w-3.5 h-3.5" />}
                onClick={() => handleDecideSod('rejected')}
              >
                Reject Request
              </Button>
              <Button
                variant="primary"
                size="sm"
                isLoading={isDecidingSod}
                leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                onClick={() => handleDecideSod('approved')}
              >
                Approve & Execute Dual-Custody
              </Button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
