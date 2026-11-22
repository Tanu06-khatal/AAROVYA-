import React, { useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { SearchBar } from '../../components/common/SearchBar';
import { DocumentCard } from '../../components/records/DocumentCard';
import { DocumentPreviewModal } from '../../components/records/DocumentPreviewModal';
import { mockHealthRecords } from '../../data/mockData';
import { HealthRecord } from '../../types';
import {
  FolderLock,
  ShieldCheck,
  User,
  Users,
  Filter,
  FileCheck2,
  Clock,
  FileText,
  Heart,
  Calendar,
  Eye,
} from 'lucide-react';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';

interface AuthorizedPatient {
  id: string;
  name: string;
  abhaId: string;
  bloodGroup: string;
  age: number;
  gender: string;
  consentExpiry: string;
  primaryDiagnosis: string;
  avatar: string;
}

export const DoctorPatientRecords: React.FC = () => {
  const authorizedPatients: AuthorizedPatient[] = [
    {
      id: 'all',
      name: 'All Authorized Patients',
      abhaId: 'ABDM-ALL-ROSTER',
      bloodGroup: 'Multiple',
      age: 0,
      gender: 'All',
      consentExpiry: 'Active Consents',
      primaryDiagnosis: 'Comprehensive Clinic Registry',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    },
    {
      id: 'p-001',
      name: 'Patient1',
      abhaId: 'ABHA-8291-0428',
      bloodGroup: 'B+',
      age: 26,
      gender: 'Female',
      consentExpiry: '24-Dec-2026',
      primaryDiagnosis: 'Cardiac Review & Lipid Profile',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
    },
    {
      id: 'p-002',
      name: 'Amit Deshmukh',
      abhaId: 'ABHA-7182-9301',
      bloodGroup: 'A+',
      age: 48,
      gender: 'Male',
      consentExpiry: '15-Jan-2027',
      primaryDiagnosis: 'Post-Hypertension Medication Review',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    },
    {
      id: 'p-003',
      name: 'Sunita Patil',
      abhaId: 'ABHA-6152-4412',
      bloodGroup: 'O+',
      age: 39,
      gender: 'Female',
      consentExpiry: '08-Dec-2026',
      primaryDiagnosis: 'Routine Check-up & Thyroid Panel',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
    },
    {
      id: 'p-004',
      name: 'Rajesh Kulkarni',
      abhaId: 'ABHA-9023-1144',
      bloodGroup: 'B-',
      age: 52,
      gender: 'Male',
      consentExpiry: '02-Feb-2027',
      primaryDiagnosis: 'Chest Discomfort Consultation',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
    },
  ];

  const [selectedPatientId, setSelectedPatientId] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedRecord, setSelectedRecord] = useState<HealthRecord | null>(null);

  const selectedPatient = authorizedPatients.find((p) => p.id === selectedPatientId) || authorizedPatients[0];

  // Distribute mock records by patient to avoid mixing
  const patientRecordsMap: Record<string, HealthRecord[]> = {
    'p-001': [mockHealthRecords[0], mockHealthRecords[1], mockHealthRecords[2]],
    'p-002': [mockHealthRecords[1], mockHealthRecords[3]],
    'p-003': [mockHealthRecords[2], mockHealthRecords[4]],
    'p-004': [mockHealthRecords[0], mockHealthRecords[4]],
  };

  const currentPatientRecords =
    selectedPatientId === 'all'
      ? mockHealthRecords
      : patientRecordsMap[selectedPatientId] || mockHealthRecords.slice(0, 2);

  // Filter records by search and category
  const filteredRecords = currentPatientRecords.filter((rec) => {
    const matchesSearch =
      rec.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.provider.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All'
        ? true
        : selectedCategory === 'Lab'
        ? rec.category.toLowerCase().includes('lab') || rec.category.toLowerCase().includes('blood')
        : selectedCategory === 'Prescription'
        ? rec.category.toLowerCase().includes('prescription')
        : selectedCategory === 'Cardiology'
        ? rec.category.toLowerCase().includes('ecg') || rec.category.toLowerCase().includes('cardio')
        : true;

    return matchesSearch && matchesCategory;
  });

  const verifiedCount = currentPatientRecords.filter(
    (r) => r.verificationStatus === 'verified' || r.verificationStatus === 'provider_verified'
  ).length;
  const pendingCount = currentPatientRecords.filter((r) => r.verificationStatus === 'pending').length;

  return (
    <div className="space-y-6 w-full">
      <PageHeader
        title="Authorized Patient Records"
        subtitle="Clinical diagnostic vault for patients who have granted active healthcare consent under ABDM"
      />

      {/* ========================================================
          1. DYNAMIC PATIENT SELECTOR CONTROL
      ======================================================== */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-borderLight shadow-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <label className="text-xs font-extrabold uppercase tracking-wider text-navy flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" />
              Select Authorized Patient
            </label>
            <p className="text-xs text-textSecondary mt-0.5">
              Filter clinical vault by authorized individual patient consent
            </p>
          </div>

          <div className="w-full sm:w-72">
            <select
              value={selectedPatientId}
              onChange={(e) => setSelectedPatientId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-borderLight rounded-xl text-navy font-bold focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all cursor-pointer"
            >
              {authorizedPatients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} {p.id !== 'all' ? `(${p.bloodGroup} • ${p.abhaId})` : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Selected Patient Clinical Summary Banner */}
        {selectedPatientId !== 'all' ? (
          <div className="p-4 rounded-2xl bg-primary-50/50 border border-primary/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <img
                src={selectedPatient.avatar}
                alt={selectedPatient.name}
                className="w-13 h-13 rounded-xl object-cover ring-2 ring-primary/30 flex-shrink-0"
              />
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-navy text-sm sm:text-base">{selectedPatient.name}</h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-danger border border-rose-200">
                    {selectedPatient.bloodGroup}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-primary border border-borderLight">
                    {selectedPatient.age} Yrs • {selectedPatient.gender}
                  </span>
                </div>
                <p className="text-xs text-textSecondary mt-0.5">
                  Universal ID: <strong className="text-navy font-mono">{selectedPatient.abhaId}</strong> • Diagnosis: <strong>{selectedPatient.primaryDiagnosis}</strong>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 self-end md:self-center text-xs">
              <div className="text-right">
                <span className="text-[10px] text-textSecondary block">Consent Valid Until</span>
                <span className="font-bold text-emerald-700">{selectedPatient.consentExpiry}</span>
              </div>
              <div className="p-2 rounded-xl bg-white border border-borderLight text-primary font-bold">
                {currentPatientRecords.length} Records
              </div>
            </div>
          </div>
        ) : (
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-textSecondary flex items-center justify-between">
            <span className="flex items-center gap-2 font-medium text-navy">
              <ShieldCheck className="w-4 h-4 text-primary" />
              Showing aggregated records across all 4 actively authorized patients
            </span>
            <span className="font-bold text-primary">{mockHealthRecords.length} Total Records</span>
          </div>
        )}
      </div>

      {/* ========================================================
          2. METRIC TILES FOR SELECTED PATIENT
      ======================================================== */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-white border border-borderLight shadow-card">
          <span className="text-xs font-semibold text-textSecondary flex items-center gap-1.5">
            <FolderLock className="w-4 h-4 text-primary" /> Total Records
          </span>
          <span className="text-2xl font-black text-navy mt-1 block">{currentPatientRecords.length}</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-borderLight shadow-card">
          <span className="text-xs font-semibold text-textSecondary flex items-center gap-1.5">
            <FileCheck2 className="w-4 h-4 text-emerald-600" /> Verified Files
          </span>
          <span className="text-2xl font-black text-emerald-700 mt-1 block">{verifiedCount}</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-borderLight shadow-card">
          <span className="text-xs font-semibold text-textSecondary flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-amber-600" /> Pending Review
          </span>
          <span className="text-2xl font-black text-amber-700 mt-1 block">{pendingCount}</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-borderLight shadow-card">
          <span className="text-xs font-semibold text-textSecondary flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-sky-600" /> ABDM Consent
          </span>
          <span className="text-2xl font-black text-sky-700 mt-1 block">Active</span>
        </div>
      </div>

      {/* ========================================================
          3. SEARCH & CATEGORY FILTER BAR
      ======================================================== */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="flex-1 w-full">
          <SearchBar
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Search records by title, doctor, facility, or keyword..."
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {['All', 'Lab', 'Prescription', 'Cardiology'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-primary text-white shadow-xs'
                  : 'bg-white border border-borderLight text-textSecondary hover:text-navy hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* ========================================================
          4. FILTERED RECORDS GRID
      ======================================================== */}
      {filteredRecords.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRecords.map((rec) => (
            <DocumentCard
              key={rec.id}
              record={rec}
              onView={setSelectedRecord}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-borderLight p-12 text-center space-y-3">
          <FolderLock className="w-10 h-10 text-slate-300 mx-auto" />
          <h4 className="font-bold text-navy text-base">No Matching Records Found</h4>
          <p className="text-xs text-textSecondary max-w-sm mx-auto">
            Try adjusting your search query or switching the category filter to view other authorized records.
          </p>
        </div>
      )}

      {/* Document Preview Modal */}
      <DocumentPreviewModal
        record={selectedRecord}
        isOpen={!!selectedRecord}
        onClose={() => setSelectedRecord(null)}
      />
    </div>
  );
};
