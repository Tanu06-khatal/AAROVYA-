import React, { useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { mockDoctorAccessRequests } from '../../data/mockData';
import { DoctorAccessRequest } from '../../types';
import { UserCheck, Check, X, Clock, Shield, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { AccessRequestService } from '../../services/api';

export const DoctorAccessRequests: React.FC = () => {
  const { role } = useAuth();
  const isDoctorView = role === 'doctor';
  const [requests, setRequests] = useState<DoctorAccessRequest[]>(mockDoctorAccessRequests);
  const [activeTab, setActiveTab] = useState<'pending' | 'active' | 'history'>('pending');
  const [actionInProgressId, setActionInProgressId] = useState<string | null>(null);

  const { showToast } = useNotifications();

  const handleApprove = async (id: string, doctorName: string) => {
    setActionInProgressId(id);
    await AccessRequestService.updateStatus(id, 'active');
    setRequests(prev =>
      prev.map(r => r.id === id ? { ...r, status: 'active', validUntil: '30 Days from now' } : r)
    );
    setActionInProgressId(null);
    showToast(`Access approved for ${doctorName} for 30 days`, 'success');
  };

  const handleReject = async (id: string, doctorName: string) => {
    setActionInProgressId(id);
    await AccessRequestService.updateStatus(id, 'rejected');
    setRequests(prev =>
      prev.map(r => r.id === id ? { ...r, status: 'rejected' } : r)
    );
    setActionInProgressId(null);
    showToast(`Access request rejected for ${doctorName}`, 'info');
  };

  const pendingCount = requests.filter(r => r.status === 'pending').length;
  const activeCount = requests.filter(r => r.status === 'active').length;

  const displayedRequests = requests.filter(r => {
    if (activeTab === 'pending') return r.status === 'pending';
    if (activeTab === 'active') return r.status === 'active';
    return r.status === 'history' || r.status === 'rejected';
  });

  return (
    <div className="space-y-6 w-full">
      <PageHeader
        title={isDoctorView ? 'Consent Requests' : 'Doctor Access Requests'}
        subtitle={
          isDoctorView
            ? 'Track patient consent requests sent from your clinical workspace'
            : 'Manage inbound clinical data access requests from verified doctors'
        }
      />

      {/* Tabs: Pending, Active, History */}
      <div className="bg-surface border-[1.5px] border-borderLight rounded-2xl p-1.5 shadow-card inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold">
        <button
          type="button"
          onClick={() => setActiveTab('pending')}
          className={`px-4 py-2 rounded-xl flex items-center gap-2 border transition-all ${
            activeTab === 'pending'
              ? 'bg-primary text-white border-primary shadow-xs font-bold'
              : 'bg-surfaceElevated text-textPrimary border-borderLight/90 hover:bg-primary-50 hover:border-primary/40 hover:text-primary'
          }`}
        >
          <span>Pending</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
              activeTab === 'pending'
                ? 'bg-white/20 text-white border border-white/25'
                : 'bg-amber-100 text-amber-800 border border-amber-200'
            }`}
          >
            {pendingCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('active')}
          className={`px-4 py-2 rounded-xl flex items-center gap-2 border transition-all ${
            activeTab === 'active'
              ? 'bg-primary text-white border-primary shadow-xs font-bold'
              : 'bg-surfaceElevated text-textPrimary border-borderLight/90 hover:bg-primary-50 hover:border-primary/40 hover:text-primary'
          }`}
        >
          <span>Active</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
              activeTab === 'active'
                ? 'bg-white/20 text-white border border-white/25'
                : 'bg-white text-primary border border-borderLight'
            }`}
          >
            {activeCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2 rounded-xl border transition-all ${
            activeTab === 'history'
              ? 'bg-primary text-white border-primary shadow-xs font-bold'
              : 'bg-surfaceElevated text-textPrimary border-borderLight/90 hover:bg-primary-50 hover:border-primary/40 hover:text-primary'
          }`}
        >
          History
        </button>
      </div>

      {/* Access Requests Cards — Crisp Equal-Sized Compact Rows */}
      <div className="space-y-3.5">
        {displayedRequests.length > 0 ? (
          displayedRequests.map((req) => (
            <div
              key={req.id}
              className={`!bg-white rounded-2xl border-[1.5px] border-borderLight border-l-4 ${
                req.status === 'pending'
                  ? 'border-l-amber-500'
                  : req.status === 'active'
                  ? 'border-l-emerald-600'
                  : 'border-l-slate-400'
              } p-4 sm:p-5 shadow-card hover:shadow-elevated transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <img
                  src={req.doctorAvatar}
                  alt={req.doctorName}
                  className="w-14 h-14 rounded-xl object-cover ring-2 ring-sky-200 flex-shrink-0"
                />
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-bold text-textPrimary text-[15px]">{req.doctorName}</h4>
                    <span className="text-xs px-2 py-0.5 rounded-md bg-sky-50 border border-sky-200 text-sky-900 font-semibold">
                      {req.hospital}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-900 font-semibold">
                      {req.specialty}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
                      <Clock className="w-3 h-3 text-amber-600" />
                      {req.requestedDate}
                    </span>
                  </div>

                  <div className="px-3.5 py-2 rounded-xl bg-surfaceElevated border border-borderLight text-[13px] text-textPrimary">
                    <span className="font-bold text-primary">Reason: </span>
                    <span>{req.reason}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Approve / Reject (Patient only) */}
              <div className="flex items-center gap-2.5 self-end sm:self-center flex-shrink-0">
                {req.status === 'pending' && !isDoctorView ? (
                  <>
                    <Button
                      variant="success"
                      size="sm"
                      isLoading={actionInProgressId === req.id}
                      onClick={() => handleApprove(req.id, req.doctorName)}
                      leftIcon={<Check className="w-4 h-4" />}
                      className="font-bold"
                    >
                      Approve
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="bg-rose-50 text-rose-700 border-rose-300 hover:bg-rose-100 font-bold"
                      isLoading={actionInProgressId === req.id}
                      onClick={() => handleReject(req.id, req.doctorName)}
                      leftIcon={<X className="w-4 h-4" />}
                    >
                      Reject
                    </Button>
                  </>
                ) : (
                  <Badge variant={req.status === 'active' ? 'verified' : req.status === 'pending' ? 'pending' : 'neutral'} size="md">
                    {req.status === 'active'
                      ? 'Access Active'
                      : req.status === 'pending'
                      ? 'Awaiting Patient Approval'
                      : 'Access Concluded'}
                  </Badge>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="p-12 text-center bg-white rounded-3xl border border-borderLight text-textSecondary">
            <UserCheck className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-navy">No {activeTab} access requests</p>
            <p className="text-xs text-textSecondary mt-1">
              New clinician requests will appear here when doctors seek medical history permissions.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

