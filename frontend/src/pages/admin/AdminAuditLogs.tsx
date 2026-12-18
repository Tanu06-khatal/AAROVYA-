import React, { useState, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { SearchBar } from '../../components/common/SearchBar';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useNotifications } from '../../context/NotificationContext';
import {
  mockAuditLogs,
  mockRetentionPolicies,
  mockLegalHolds,
  mockCryptographicDisposalCerts,
} from '../../data/mockData';
import {
  AuditLogItem,
  RetentionPolicyRecord,
  LegalHoldRecord,
  CryptographicDisposalCert,
} from '../../types';
import { AdminGovernanceService } from '../../services/api';
import {
  Activity,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Scale,
  Archive,
  Trash2,
  CheckCircle2,
  XCircle,
  Lock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

const getInitials = (name: string): string => {
  const cleaned = name.replace(/^(Dr\.|Mr\.|Ms\.|Mrs\.)\s+/i, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SY';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

const getRoleBadgeClass = (role: string): string => {
  const r = role.toLowerCase();
  if (r.includes('patient')) return 'bg-emerald-50 text-emerald-800 border-emerald-200';
  if (r.includes('doctor')) return 'bg-sky-50 text-sky-800 border-sky-200';
  if (r.includes('lab')) return 'bg-amber-50 text-amber-800 border-amber-200';
  if (r.includes('admin')) return 'bg-violet-50 text-violet-800 border-violet-200';
  return 'bg-slate-100 text-slate-700 border-slate-200';
};

interface RingGaugeProps {
  percentage: number;
  strokeColor: string;
  trackColor: string;
}

const RingGauge: React.FC<RingGaugeProps> = ({ percentage, strokeColor, trackColor }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative w-12 h-12 flex items-center justify-center flex-shrink-0">
      <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r={radius} fill="none" stroke={trackColor} strokeWidth="5" />
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute text-[11px] font-bold text-textPrimary tabular-nums">
        {clamped}%
      </span>
    </div>
  );
};

export const AdminAuditLogs: React.FC = () => {
  const { showToast } = useNotifications();
  const location = useLocation();
  const isSecurityView = location.pathname === '/admin/security';

  const [activeTab, setActiveTab] = useState<'audit' | 'retention' | 'legal-holds' | 'disposal'>(
    'audit'
  );

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState<string>('All');
  const [selectedAction, setSelectedAction] = useState<string>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [inspectingLog, setInspectingLog] = useState<AuditLogItem | null>(null);

  const [legalHolds, setLegalHolds] = useState<LegalHoldRecord[]>(mockLegalHolds);
  const [retentionPolicies] = useState<RetentionPolicyRecord[]>(mockRetentionPolicies);
  const [disposalCerts] = useState<CryptographicDisposalCert[]>(mockCryptographicDisposalCerts);

  const [isNewHoldModalOpen, setIsNewHoldModalOpen] = useState(false);
  const [newHoldCourtRef, setNewHoldCourtRef] = useState('');
  const [newHoldEntityId, setNewHoldEntityId] = useState('');
  const [newHoldEntityType, setNewHoldEntityType] = useState<
    'Patient' | 'Doctor' | 'Laboratory' | 'Hospital Facility'
  >('Doctor');
  const [newHoldReason, setNewHoldReason] = useState('');
  const [newHoldFrozenCount, setNewHoldFrozenCount] = useState(10);

  const pageSize = 7;

  const filteredLogs = useMemo(
    () =>
      mockAuditLogs.filter((log) => {
        const matchesSearch =
          log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (log.ipAddress && log.ipAddress.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesRole = selectedRole === 'All' || log.role === selectedRole;
        const matchesAction = selectedAction === 'All' || log.action === selectedAction;
        return matchesSearch && matchesRole && matchesAction;
      }),
    [searchTerm, selectedRole, selectedAction]
  );

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / pageSize));
  const currentLogs = filteredLogs.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const actionColors: Record<string, 'verified' | 'info' | 'pending' | 'rejected' | 'neutral'> = {
    View: 'info',
    Share: 'verified',
    Upload: 'verified',
    Verify: 'verified',
    Revoke: 'rejected',
    Login: 'neutral',
  };

  const activeHoldCount = legalHolds.filter((h) => h.status === 'Active Frozen').length;
  const authorizedEventCount = mockAuditLogs.filter(
    (l) => l.action === 'Verify' || l.action === 'Share' || l.action === 'Upload'
  ).length;
  const authorizedSharePct =
    mockAuditLogs.length > 0 ? (authorizedEventCount / mockAuditLogs.length) * 100 : 0;

  const actionChartData = useMemo(() => {
    const palette: Record<string, string> = {
      View: '#2563EB',
      Share: '#16A34A',
      Upload: '#0891B2',
      Verify: '#7C3AED',
      Revoke: '#DC2626',
      Login: '#F59E0B',
    };
    const counts: Record<string, number> = {};
    mockAuditLogs.forEach((l) => {
      counts[l.action] = (counts[l.action] || 0) + 1;
    });
    return Object.keys(palette)
      .filter((k) => counts[k])
      .map((action) => ({
        action,
        count: counts[action] || 0,
        color: palette[action],
      }));
  }, []);

  const roleChartData = useMemo(() => {
    const rolePalette: Record<string, string> = {
      Patient: '#16A34A',
      Doctor: '#2563EB',
      Laboratory: '#EA580C',
      Admin: '#7C3AED',
      System: '#0891B2',
    };
    const counts: Record<string, number> = {};
    mockAuditLogs.forEach((l) => {
      counts[l.role] = (counts[l.role] || 0) + 1;
    });
    return Object.entries(counts).map(([role, count]) => ({
      name: role,
      value: count,
      color: rolePalette[role] || '#64748B',
    }));
  }, []);

  const handleExportCSV = () => {
    try {
      const headers = ['Log ID', 'Timestamp', 'User', 'Role', 'Action', 'Details', 'IP Address'];
      const rows = filteredLogs.map((l) => [
        l.id,
        l.timestamp,
        `"${l.user}"`,
        l.role,
        l.action,
        `"${l.details.replace(/"/g, '""')}"`,
        l.ipAddress || '—',
      ]);
      const csvContent =
        'data:text/csv;charset=utf-8,' +
        [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute(
        'download',
        `AAROVYA_Audit_Trail_${new Date().toISOString().slice(0, 10)}.csv`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Audit log CSV exported successfully.', 'success');
    } catch {
      showToast('Failed to export CSV. Please try again.', 'error');
    }
  };

  const handleReleaseLegalHold = async (holdId: string) => {
    try {
      const updated = await AdminGovernanceService.releaseLegalHold(holdId);
      setLegalHolds((prev) => prev.map((h) => (h.id === updated.id ? updated : h)));
      showToast(`Legal hold ${updated.id} released.`, 'info');
    } catch {
      showToast('Failed to release legal hold.', 'error');
    }
  };

  const handleCreateLegalHold = async () => {
    if (!newHoldCourtRef.trim() || !newHoldEntityId.trim() || !newHoldReason.trim()) {
      showToast('Please provide reference ID, target entity ID, and reason.', 'error');
      return;
    }
    try {
      const newHold = await AdminGovernanceService.createLegalHold({
        courtOrAgencyReference: newHoldCourtRef,
        custodianEntityId: newHoldEntityId,
        custodianEntityType: newHoldEntityType,
        reason: newHoldReason,
        recordsFrozenCount: Number(newHoldFrozenCount) || 1,
        issuedByOfficer: 'System Administrator',
      });
      setLegalHolds((prev) => [newHold, ...prev]);
      setIsNewHoldModalOpen(false);
      setNewHoldCourtRef('');
      setNewHoldEntityId('');
      setNewHoldReason('');
      showToast(`Legal hold attached: ${newHold.id}.`, 'success');
    } catch {
      showToast('Failed to create legal hold.', 'error');
    }
  };

  return (
    <div className="space-y-5 w-full">
      {/* 1. Executive Header Card */}
      <section className="bg-surface rounded-2xl border-[1.5px] border-border border-l-4 border-l-primary px-5 py-4 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary-50 text-primary text-xs font-semibold border border-primary/20">
              {isSecurityView ? (
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Activity className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {isSecurityView ? 'Security Governance' : 'Audit Trail'}
            </span>
            <h1 className="type-main-title text-textPrimary">
              {isSecurityView
                ? 'Security Monitoring & Compliance Controls'
                : 'Audit Logs & Retention Governance'}
            </h1>
            <p className="text-sm text-textSecondary max-w-2xl">
              Review platform access events, data retention policies, legal holds, and sanitization records.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
            <Button
              variant="primary"
              size="md"
              leftIcon={<Download className="w-4 h-4" />}
              onClick={handleExportCSV}
            >
              Export Audit CSV
            </Button>
          </div>
        </div>
      </section>

      {/* 2. Vibrant Multi-Color KPI + Gauge Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="relative overflow-hidden rounded-2xl p-4 text-white bg-gradient-to-br from-[#6D28D9] via-[#7C3AED] to-[#8B5CF6] shadow-card">
          <div className="pointer-events-none absolute -right-4 -top-4 w-16 h-16 rounded-full bg-white/15" />
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-violet-100">Recorded Events</p>
              <p className="text-3xl font-extrabold mt-1 tabular-nums">{mockAuditLogs.length}</p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
              <Activity className="w-4 h-4 text-white" aria-hidden="true" />
            </div>
          </div>
          <p className="text-[11.5px] text-violet-100 mt-2">Platform audit entries</p>
        </div>

        <div className="relative overflow-hidden rounded-2xl p-4 text-white bg-gradient-to-br from-[#1D4ED8] via-[#2563EB] to-[#4F46E5] shadow-card">
          <div className="pointer-events-none absolute -right-4 -top-4 w-16 h-16 rounded-full bg-white/15" />
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-blue-100">Retention Rules</p>
              <p className="text-3xl font-extrabold mt-1 tabular-nums">
                {retentionPolicies.length}
              </p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
              <Archive className="w-4 h-4 text-white" aria-hidden="true" />
            </div>
          </div>
          <p className="text-[11.5px] text-blue-100 mt-2">Configured categories</p>
        </div>

        <div className="relative overflow-hidden rounded-2xl p-4 text-white bg-gradient-to-br from-[#EA580C] via-[#F97316] to-[#F59E0B] shadow-card">
          <div className="pointer-events-none absolute -right-4 -top-4 w-16 h-16 rounded-full bg-white/15" />
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-amber-50">Active Legal Holds</p>
              <p className="text-3xl font-extrabold mt-1 tabular-nums">{activeHoldCount}</p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
              <Scale className="w-4 h-4 text-white" aria-hidden="true" />
            </div>
          </div>
          <p className="text-[11.5px] text-amber-50 mt-2">Protected from auto-purge</p>
        </div>

        <div className="rounded-2xl p-4 bg-surface border-[1.5px] border-border shadow-xs flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-textSecondary">Verified Actions</p>
            <p className="text-xl font-bold text-emerald-700 mt-1 tabular-nums">
              {authorizedEventCount} Events
            </p>
            <p className="text-[11.5px] text-textMuted mt-0.5">Verify, upload &amp; share</p>
          </div>
          <RingGauge
            percentage={authorizedSharePct}
            strokeColor="#16A34A"
            trackColor="#DCFCE7"
          />
        </div>

        <div className="rounded-2xl p-4 bg-surface border-[1.5px] border-border shadow-xs flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-textSecondary">Disposal Records</p>
            <p className="text-xl font-bold text-primary mt-1 tabular-nums">
              {disposalCerts.length} Certs
            </p>
            <p className="text-[11.5px] text-textMuted mt-0.5">Logged sanitization</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-violet-50 border border-violet-200 flex items-center justify-center text-primary">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* 3. Visual Audit Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-6 aarovya-card p-5 space-y-3">
          <div className="pb-2.5 border-b border-borderLight">
            <h2 className="type-card-heading">Events by Action Type</h2>
            <p className="type-card-desc">Color-coded breakdown across recorded audit logs</p>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={actionChartData} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="action" stroke="#475569" fontSize={11} tickLine={false} />
                <YAxis stroke="#475569" fontSize={11} tickLine={false} allowDecimals={false} />
                <Tooltip
                  cursor={{ fill: '#F5F3FA' }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '10px',
                    border: '1px solid #DAD2E8',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Events" radius={[8, 8, 0, 0]} maxBarSize={36}>
                  {actionChartData.map((entry) => (
                    <Cell key={entry.action} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-6 aarovya-card p-5 flex flex-col justify-between gap-3">
          <div className="pb-2.5 border-b border-borderLight">
            <h2 className="type-card-heading">Audit Activity by Actor Role</h2>
            <p className="type-card-desc">Distribution across portal and system identities</p>
          </div>

          <div className="flex items-center gap-6 my-auto">
            <div className="relative w-36 h-36 flex-shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={roleChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={42}
                    outerRadius={62}
                    paddingAngle={roleChartData.length > 1 ? 4 : 0}
                    dataKey="value"
                    stroke="none"
                  >
                    {roleChartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '10px',
                      border: '1px solid #DAD2E8',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-extrabold text-textPrimary tabular-nums leading-none">
                  {mockAuditLogs.length}
                </span>
                <span className="text-[11px] font-medium text-textMuted mt-0.5">Logs</span>
              </div>
            </div>

            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
              {roleChartData.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-inputSurface border border-border text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-semibold text-textSecondary truncate">{item.name}</span>
                  </div>
                  <span className="font-bold text-textPrimary tabular-nums">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* 4. Segmented Tab Switcher */}
      <div className="bg-surface border-[1.5px] border-borderLight rounded-2xl p-1.5 shadow-card inline-flex items-center gap-1.5 overflow-x-auto hide-scrollbar max-w-full">
        {[
          { id: 'audit', label: 'Access & Activity Ledger', icon: <Activity className="w-4 h-4" /> },
          { id: 'retention', label: 'Retention Policies', icon: <Archive className="w-4 h-4" /> },
          { id: 'legal-holds', label: 'Legal Holds', icon: <Scale className="w-4 h-4" /> },
          { id: 'disposal', label: 'Disposal Certificates', icon: <Trash2 className="w-4 h-4" /> },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-[#6D28D9] text-white border-[#6D28D9] shadow-xs font-bold'
                  : 'bg-surfaceElevated text-textPrimary border-borderLight/90 hover:text-primary hover:bg-primary-50 hover:border-primary/40'
              }`}
            >
              <span className={isActive ? 'text-white' : 'text-primary'}>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: AUDIT LEDGER */}
      {activeTab === 'audit' && (
        <div className="space-y-5">
          <div className="aarovya-card p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <SearchBar
              value={searchTerm}
              onChange={(val) => {
                setSearchTerm(val);
                setCurrentPage(1);
              }}
              placeholder="Search by user, event details, or IP address..."
              className="w-full sm:w-96"
            />

            <div className="flex items-center gap-2.5 flex-wrap">
              <select
                value={selectedRole}
                onChange={(e) => {
                  setSelectedRole(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by role"
                className="min-h-[40px] px-3.5 py-2 text-xs bg-inputSurface border-[1.5px] border-borderStrong/80 rounded-xl text-textPrimary font-semibold focus:bg-white focus:border-primary focus:outline-none"
              >
                <option value="All">All Roles</option>
                <option value="Patient">Patient</option>
                <option value="Doctor">Doctor</option>
                <option value="Admin">Administrator</option>
                <option value="Laboratory">Laboratory</option>
                <option value="System">System</option>
              </select>

              <select
                value={selectedAction}
                onChange={(e) => {
                  setSelectedAction(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by action"
                className="min-h-[40px] px-3.5 py-2 text-xs bg-inputSurface border-[1.5px] border-borderStrong/80 rounded-xl text-textPrimary font-semibold focus:bg-white focus:border-primary focus:outline-none"
              >
                <option value="All">All Actions</option>
                <option value="View">View</option>
                <option value="Share">Share</option>
                <option value="Upload">Upload</option>
                <option value="Verify">Verify</option>
                <option value="Revoke">Revoke</option>
                <option value="Login">Login</option>
              </select>
            </div>
          </div>

          <div className="aarovya-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border bg-inputSurface text-textSecondary font-semibold text-xs">
                    <th className="py-3.5 px-4">Timestamp &amp; ID</th>
                    <th className="py-3.5 px-4">Actor &amp; Role</th>
                    <th className="py-3.5 px-4">Source IP</th>
                    <th className="py-3.5 px-4">Action</th>
                    <th className="py-3.5 px-4">Event Details</th>
                    <th className="py-3.5 px-4 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderLight">
                  {currentLogs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-textSecondary text-sm">
                        No audit records matched your filter criteria.
                      </td>
                    </tr>
                  ) : (
                    currentLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-primary-50/40 transition-colors">
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="font-semibold text-textPrimary block text-xs">
                            {log.timestamp}
                          </span>
                          <span className="text-[11px] text-textMuted font-mono">{log.id}</span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-primary-50 border border-primary/20 text-primary font-bold text-xs flex items-center justify-center flex-shrink-0">
                              {getInitials(log.user)}
                            </div>
                            <div>
                              <span className="font-semibold text-textPrimary block text-xs">
                                {log.user}
                              </span>
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border mt-0.5 ${getRoleBadgeClass(
                                  log.role
                                )}`}
                              >
                                {log.role}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-xs text-textSecondary font-mono">
                          {log.ipAddress || '—'}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <Badge variant={actionColors[log.action] || 'neutral'} size="sm">
                            {log.action}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-textSecondary max-w-md truncate">
                          {log.details}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <Button
                            variant="outline"
                            size="sm"
                            leftIcon={<Eye className="w-3.5 h-3.5 text-primary" />}
                            onClick={() => setInspectingLog(log)}
                          >
                            View
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="p-4 border-t border-borderLight flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-textSecondary">
              <span>
                Showing {filteredLogs.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} to{' '}
                {Math.min(currentPage * pageSize, filteredLogs.length)} of {filteredLogs.length}{' '}
                entries
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-1.5 rounded-lg border border-border bg-inputSurface hover:bg-white disabled:opacity-40 disabled:pointer-events-none transition-colors"
                  aria-label="Previous Page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`px-3 py-1 rounded-lg font-bold transition-all ${
                      currentPage === page
                        ? 'bg-[#6D28D9] text-white shadow-xs'
                        : 'border border-border bg-inputSurface hover:bg-white text-textPrimary'
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-1.5 rounded-lg border border-border bg-inputSurface hover:bg-white disabled:opacity-40 disabled:pointer-events-none transition-colors"
                  aria-label="Next Page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: RETENTION POLICIES */}
      {activeTab === 'retention' && (
        <div className="aarovya-card p-5 sm:p-6 space-y-4">
          <div className="pb-3 border-b border-borderLight">
            <h2 className="type-section-heading">Data Lifecycle &amp; Retention Policies</h2>
            <p className="type-card-desc mt-0.5">
              Configured retention durations and hold rules across health data categories.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-inputSurface text-textSecondary text-xs font-semibold border-y border-border">
                <tr>
                  <th className="px-4 py-3">Data Category</th>
                  <th className="px-4 py-3">Duration</th>
                  <th className="px-4 py-3">Legal Basis</th>
                  <th className="px-4 py-3">Purge Mode</th>
                  <th className="px-4 py-3 text-right">Active Holds</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderLight">
                {retentionPolicies.map((pol) => (
                  <tr key={pol.id} className="hover:bg-primary-50/40 transition-colors">
                    <td className="px-4 py-3.5 font-semibold text-textPrimary">
                      {pol.dataCategory}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-50 text-sky-800 border border-sky-200">
                        {pol.retentionPeriodYears} Years
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-textSecondary max-w-sm leading-relaxed">
                      {pol.legalBasis}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-textPrimary">
                      {pol.autoPurgeMode}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {pol.activeLegalHoldsCount > 0 ? (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                          {pol.activeLegalHoldsCount} Hold Active
                        </span>
                      ) : (
                        <span className="text-textMuted text-xs">None</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: LEGAL HOLDS */}
      {activeTab === 'legal-holds' && (
        <div className="space-y-5">
          <div className="aarovya-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="type-section-heading flex items-center gap-2">
                <Scale className="w-5 h-5 text-amber-600" aria-hidden="true" />
                <span>Active Legal &amp; Regulatory Holds</span>
              </h2>
              <p className="type-card-desc mt-0.5">
                Suspends automated retention purging for records subject to official review or notice.
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Scale className="w-4 h-4" />}
              onClick={() => setIsNewHoldModalOpen(true)}
            >
              Attach Legal Hold
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {legalHolds.map((h) => (
              <div key={h.id} className="aarovya-card p-5 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-mono font-bold text-primary">{h.id}</span>
                      <h3 className="text-base font-bold text-textPrimary mt-0.5">
                        {h.courtOrAgencyReference}
                      </h3>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                        h.status === 'Active Frozen'
                          ? 'bg-rose-50 text-rose-800 border-rose-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {h.status}
                    </span>
                  </div>

                  <p className="text-sm text-textSecondary leading-relaxed">{h.reason}</p>

                  <div className="bg-inputSurface p-3 rounded-xl border border-border text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-textSecondary">Target Custodian:</span>
                      <span className="font-mono font-bold text-textPrimary">
                        {h.custodianEntityType} ({h.custodianEntityId})
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-textSecondary">Frozen Records:</span>
                      <span className="font-bold text-rose-700">
                        {h.recordsFrozenCount} Records
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-textSecondary">Issued By:</span>
                      <span className="text-textPrimary font-medium">{h.issuedByOfficer}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-borderLight flex items-center justify-between">
                  <span className="text-xs text-textSecondary font-mono">
                    Issued: {h.issuedDate}
                  </span>
                  {h.status === 'Active Frozen' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleReleaseLegalHold(h.id)}
                    >
                      Release Hold
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: DISPOSAL CERTIFICATES */}
      {activeTab === 'disposal' && (
        <div className="aarovya-card p-5 sm:p-6 space-y-4">
          <div className="pb-3 border-b border-borderLight">
            <h2 className="type-section-heading">Data Sanitization Records</h2>
            <p className="type-card-desc mt-0.5">
              Recorded certificates for expired accounts and clinical files sanitized after retention expiry.
            </p>
          </div>

          <div className="space-y-3">
            {disposalCerts.map((cert) => (
              <div
                key={cert.disposalId}
                className="p-4 rounded-xl bg-inputSurface border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-textPrimary text-xs">
                      {cert.disposalId}
                    </span>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                      Certified
                    </span>
                  </div>
                  <p className="text-xs text-textSecondary">
                    Method: <strong className="text-textPrimary">{cert.method}</strong>
                  </p>
                  <p className="text-xs text-textSecondary">
                    Records Purged: <strong>{cert.recordsDisposedCount}</strong> · Verified by:{' '}
                    {cert.disposalOfficer1} &amp; {cert.disposalOfficer2}
                  </p>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Download className="w-3.5 h-3.5" />}
                  onClick={() =>
                    showToast(`Downloaded certificate record ${cert.disposalId}`, 'success')
                  }
                >
                  Download Record
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AUDIT DETAILS MODAL */}
      {inspectingLog && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface rounded-2xl border-2 border-primary/40 max-w-xl w-full p-6 sm:p-7 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between border-b border-borderLight pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-primary-50 text-primary border border-primary/20">
                    Event {inspectingLog.id}
                  </span>
                  <Badge variant={actionColors[inspectingLog.action] || 'neutral'} size="sm">
                    {inspectingLog.action}
                  </Badge>
                </div>
                <h3 className="type-modal-heading mt-1.5">Audit Entry Details</h3>
                <p className="text-xs text-textSecondary mt-0.5">
                  Timestamp: {inspectingLog.timestamp}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectingLog(null)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full bg-inputSurface text-textSecondary hover:text-textPrimary border border-border flex items-center justify-center"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-inputSurface p-4 rounded-xl border border-border">
              <div>
                <span className="text-textSecondary font-medium">Actor / User:</span>
                <p className="font-bold text-textPrimary text-sm mt-0.5">{inspectingLog.user}</p>
              </div>
              <div>
                <span className="text-textSecondary font-medium">Role:</span>
                <p className="font-semibold text-textPrimary mt-0.5">{inspectingLog.role}</p>
              </div>
              <div>
                <span className="text-textSecondary font-medium">Source IP:</span>
                <p className="font-mono font-semibold text-textPrimary mt-0.5">
                  {inspectingLog.ipAddress || '—'}
                </p>
              </div>
              <div>
                <span className="text-textSecondary font-medium">Event Status:</span>
                <p className="font-bold text-emerald-700 mt-0.5 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Recorded
                </p>
              </div>
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-textSecondary block mb-1.5">
                Event Description
              </span>
              <p className="text-sm text-textPrimary bg-inputSurface p-3.5 rounded-xl border border-border leading-relaxed">
                {inspectingLog.details}
              </p>
            </div>

            <div className="flex justify-end pt-3 border-t border-borderLight">
              <Button variant="primary" size="sm" onClick={() => setInspectingLog(null)}>
                Close Entry
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ATTACH LEGAL HOLD MODAL */}
      {isNewHoldModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface rounded-2xl border-2 border-primary/40 max-w-lg w-full p-6 sm:p-7 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between border-b border-borderLight pb-3">
              <div>
                <h3 className="type-modal-heading">Attach Legal Hold</h3>
                <p className="text-xs text-textSecondary">
                  Suspend automatic disposal for affected records
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsNewHoldModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full bg-inputSurface text-textSecondary hover:text-textPrimary border border-border flex items-center justify-center"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="type-form-label block mb-1">Court / Agency Reference</label>
                <input
                  type="text"
                  value={newHoldCourtRef}
                  onChange={(e) => setNewHoldCourtRef(e.target.value)}
                  placeholder="e.g. HC/BOM/MED-NEGL/2026/891"
                  className="aarovya-input pl-3.5 pr-3.5"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="type-form-label block mb-1">Entity Type</label>
                  <select
                    value={newHoldEntityType}
                    onChange={(e) => setNewHoldEntityType(e.target.value as typeof newHoldEntityType)}
                    className="aarovya-input pl-3 pr-3"
                  >
                    <option value="Doctor">Doctor</option>
                    <option value="Laboratory">Laboratory</option>
                    <option value="Patient">Patient</option>
                    <option value="Hospital Facility">Hospital Facility</option>
                  </select>
                </div>
                <div>
                  <label className="type-form-label block mb-1">Target Entity ID</label>
                  <input
                    type="text"
                    value={newHoldEntityId}
                    onChange={(e) => setNewHoldEntityId(e.target.value)}
                    placeholder="e.g. doc-9941"
                    className="aarovya-input pl-3.5 pr-3.5"
                  />
                </div>
              </div>

              <div>
                <label className="type-form-label block mb-1">Reason / Order Summary</label>
                <textarea
                  value={newHoldReason}
                  onChange={(e) => setNewHoldReason(e.target.value)}
                  rows={2}
                  placeholder="State investigation or agency reference..."
                  className="w-full p-3 rounded-xl border-[1.5px] border-borderStrong/80 bg-inputSurface focus:bg-white text-sm text-textPrimary"
                />
              </div>

              <div>
                <label className="type-form-label block mb-1">Records to Freeze</label>
                <input
                  type="number"
                  value={newHoldFrozenCount}
                  onChange={(e) => setNewHoldFrozenCount(Number(e.target.value))}
                  min={1}
                  className="aarovya-input pl-3.5 pr-3.5"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-borderLight">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsNewHoldModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Scale className="w-3.5 h-3.5" />}
                onClick={handleCreateLegalHold}
              >
                Apply Legal Hold
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
