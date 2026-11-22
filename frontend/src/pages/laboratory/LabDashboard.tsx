import React, { useState } from 'react';
import { StatCard } from '../../components/common/StatCard';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { mockLabTestRequests } from '../../data/mockData';
import { LabTestRequest } from '../../types';
import { Microscope, UploadCloud, Clock, CheckCircle2, FileText, Activity } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';
import { LabService } from '../../services/api';
import { BrandLogo } from '../../components/common/BrandLogo';

export const LabDashboard: React.FC = () => {
  const [requests, setRequests] = useState<LabTestRequest[]>(mockLabTestRequests);
  const navigate = useNavigate();
  const { showToast } = useNotifications();

  const handleUpdateStatus = async (id: string, newStatus: 'Pending' | 'In-Progress' | 'Completed') => {
    await LabService.updateRequestStatus(id, newStatus);
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r)));
    showToast(`Test request marked as ${newStatus}`, 'success');
  };

  const pendingCount = requests.filter((r) => r.status === 'Pending').length;
  const inProgressCount = requests.filter((r) => r.status === 'In-Progress').length;
  const completedCount = requests.filter((r) => r.status === 'Completed').length;

  return (
    <div className="space-y-6">
      {/* 1. Laboratory Overview Banner */}
      <div className="bg-gradient-to-r from-banner-from to-banner-to rounded-3xl p-6 sm:p-8 text-white shadow-elevated relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-semibold backdrop-blur-xs mb-3">
              <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
              <span>NABL & ICMR Accredited Central Lab Node</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              ABC Diagnostics & Molecular Pathology
            </h1>
            <p className="text-xs sm:text-sm text-amber-100 mt-1 max-w-xl">
              NABL Accreditation ID: NABL-LAB-9041 • FC Road Regional Center • High-Throughput Diagnostic Processing
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<UploadCloud className="w-4 h-4" />}
              onClick={() => navigate('/laboratory/upload-report')}
              className="bg-white/10 hover:bg-white/20 text-white border-white/30 backdrop-blur"
            >
              Upload Verified Report
            </Button>
          </div>
        </div>

        {/* Decorative Brand Logo Mark in Header */}
        <div className="absolute right-4 bottom-2 opacity-15 pointer-events-none hidden md:block">
          <BrandLogo size="lg" linkTo="" />
        </div>
      </div>

      {/* 2. Test Request Statistics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          title="Test Requests"
          value={requests.length}
          subtitle="Total assigned tests"
          icon={<Microscope className="w-5 h-5 text-primary" />}
          variant="primary"
          onClick={() => navigate('/laboratory/test-requests')}
        />
        <StatCard
          title="In-Progress"
          value={inProgressCount || 2}
          subtitle="Active sample processing"
          icon={<Activity className="w-5 h-5 text-sky-600" />}
        />
        <StatCard
          title="Reports Uploaded"
          value={completedCount || 8}
          subtitle="Digitally signed & delivered"
          icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />}
          variant="success"
        />
        <StatCard
          title="Pending Queue"
          value={pendingCount || 4}
          subtitle="Awaiting specimen intake"
          icon={<Clock className="w-5 h-5 text-amber-600" />}
          variant="warning"
        />
      </div>

      {/* 3 & 4. Grid: Recent Test Requests & Pending Reports / Recent Lab Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Recent Test Requests Table */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-borderLight">
            <div>
              <h3 className="font-extrabold text-navy text-base">Recent Test Requisitions</h3>
              <p className="text-xs text-textSecondary mt-0.5">Diagnostic sample requisition intake queue</p>
            </div>
            <span className="text-xs font-bold bg-primary-50 text-primary px-3 py-1 rounded-full border border-borderLight">
              {requests.length} Requests
            </span>
          </div>

          <div className="space-y-3">
            {requests.map((req) => (
              <div
                key={req.id}
                className="p-4 rounded-2xl border border-borderLight hover:border-primary transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/40"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-navy text-sm sm:text-base">{req.patientName}</h4>
                    <span className="text-xs text-textSecondary font-mono">{req.patientPhone}</span>
                  </div>
                  <p className="text-xs font-semibold text-primary">{req.testName}</p>
                  <p className="text-[11px] text-textSecondary">
                    Referred by: <strong>{req.referringDoctor}</strong> • Requested: {req.requestedDate}
                  </p>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <Badge
                    variant={
                      req.status === 'Completed'
                        ? 'verified'
                        : req.status === 'In-Progress'
                        ? 'info'
                        : 'pending'
                    }
                    size="sm"
                  >
                    {req.status}
                  </Badge>

                  {req.status !== 'Completed' ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleUpdateStatus(req.id, req.status === 'Pending' ? 'In-Progress' : 'Completed')}
                    >
                      {req.status === 'Pending' ? 'Start Processing' : 'Mark Completed'}
                    </Button>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<FileText className="w-4 h-4 text-emerald-600" />}
                      onClick={() => showToast('Opening completed digital report', 'info')}
                    >
                      View Report
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Pending Reports & Activity */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-borderLight">
              <h3 className="font-extrabold text-navy text-sm">Laboratory Overview</h3>
              <Microscope className="w-4 h-4 text-primary" />
            </div>
            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-borderLight">
                <p className="font-bold text-navy">Equipment Status</p>
                <p className="text-[11px] text-textSecondary mt-0.5">Automated Hematology Analyzer: Online</p>
                <p className="text-[11px] text-textSecondary">Cobas 6000 Biochemistry: Calibrated</p>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-borderLight">
                <p className="font-bold text-navy">Average Turnaround Time</p>
                <p className="text-[11px] text-textSecondary mt-0.5">CBC & Routine: 2.5 hours</p>
                <p className="text-[11px] text-textSecondary">Lipid & Metabolic: 4.0 hours</p>
              </div>

              <Link to="/laboratory/upload-report" className="block">
                <Button variant="primary" size="sm" fullWidth leftIcon={<UploadCloud className="w-4 h-4" />}>
                  Dispatch New Report
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
