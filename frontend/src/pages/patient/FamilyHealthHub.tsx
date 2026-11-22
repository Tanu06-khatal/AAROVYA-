import React, { useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';
import { mockFamilyMembers, mockHealthRecords } from '../../data/mockData';
import { FamilyMember, HealthRecord } from '../../types';
import {
  Users,
  Plus,
  ShieldCheck,
  Heart,
  User,
  FolderLock,
  FileText,
  Calendar,
  Eye,
  CheckCircle2,
  Lock,
  Activity,
  Droplet,
  Scale,
  Sparkles,
} from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { DocumentPreviewModal } from '../../components/records/DocumentPreviewModal';

export const FamilyHealthHub: React.FC = () => {
  const [members, setMembers] = useState<FamilyMember[]>(mockFamilyMembers);
  const [selectedMemberId, setSelectedMemberId] = useState<string>(mockFamilyMembers[0].id);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [profileModalMember, setProfileModalMember] = useState<FamilyMember | null>(null);
  const [previewRecord, setPreviewRecord] = useState<HealthRecord | null>(null);

  // Form states for adding member
  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState<FamilyMember['relationship']>('Sister');
  const [bloodGroup, setBloodGroup] = useState('B+');
  const [age, setAge] = useState('24');
  const [gender, setGender] = useState('Female');

  const { showToast } = useNotifications();

  const activeMember = members.find((m) => m.id === selectedMemberId) || members[0];

  // Specific simulated health profiles for each family member
  const memberDetails: Record<
    string,
    {
      conditions: string;
      allergies: string;
      primaryDoctor: string;
      vitals: { bp: string; pulse: string; sugar: string; weight: string };
      records: HealthRecord[];
    }
  > = {
    'fam-001': {
      conditions: 'Mild Hypertension (Managed)',
      allergies: 'Penicillin, Dust Pollen',
      primaryDoctor: 'Dr. Priya Sharma (Cardiology)',
      vitals: { bp: '118/76 mmHg', pulse: '72 bpm', sugar: '94 mg/dL', weight: '58 kg' },
      records: mockHealthRecords.slice(0, 4),
    },
    'fam-002': {
      conditions: 'Type 2 Diabetes, Joint Arthralgia',
      allergies: 'Sulfa Drugs',
      primaryDoctor: 'Dr. Amit Verma (Internal Medicine)',
      vitals: { bp: '130/84 mmHg', pulse: '78 bpm', sugar: '138 mg/dL', weight: '74 kg' },
      records: mockHealthRecords.slice(1, 4),
    },
    'fam-003': {
      conditions: 'Thyroid Hypothyroidism',
      allergies: 'None Reported',
      primaryDoctor: 'Dr. Sunita Rao (Endocrinology)',
      vitals: { bp: '122/80 mmHg', pulse: '70 bpm', sugar: '105 mg/dL', weight: '62 kg' },
      records: mockHealthRecords.slice(2, 5),
    },
    'fam-004': {
      conditions: 'None (Healthy Athletic)',
      allergies: 'Shellfish',
      primaryDoctor: 'Dr. Rajesh Deshmukh (Sports Med)',
      vitals: { bp: '114/72 mmHg', pulse: '64 bpm', sugar: '88 mg/dL', weight: '68 kg' },
      records: [mockHealthRecords[0], mockHealthRecords[3]],
    },
  };

  const currentDetails = memberDetails[activeMember.id] || {
    conditions: 'Routine Monitoring',
    allergies: 'None',
    primaryDoctor: 'Dr. General Physician',
    vitals: { bp: '120/80 mmHg', pulse: '72 bpm', sugar: '95 mg/dL', weight: '60 kg' },
    records: mockHealthRecords.slice(0, 2),
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newMember: FamilyMember = {
      id: `fam-${Date.now()}`,
      name: name.trim(),
      relationship,
      bloodGroup,
      age: parseInt(age) || 25,
      gender,
      recordCount: 3,
      authorizedAccess: true,
      avatar:
        gender === 'Female'
          ? 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200'
          : 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
    };

    setMembers([...members, newMember]);
    setSelectedMemberId(newMember.id);
    setIsAddModalOpen(false);
    setName('');
    showToast(`Linked ${newMember.name} (${relationship}) with verified sovereign access.`, 'success');
  };

  return (
    <div className="space-y-6 w-full">
      <PageHeader
        title="Family Health Hub"
        subtitle="Manage unified medical lockers, individual records, and ABDM consent authorizations for your entire family"
        action={
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsAddModalOpen(true)}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Add Family Member
          </Button>
        }
      />

      {/* ========================================================
          1. FAMILY MEMBER SELECTOR BAR
      ======================================================== */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-xs font-extrabold uppercase tracking-wider text-navy flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" />
            Select Authorized Family Member Locker
          </label>
          <span className="text-xs text-textSecondary font-medium">
            {members.length} Authorized Members
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {members.map((member) => {
            const isSelected = member.id === activeMember.id;
            return (
              <div
                key={member.id}
                onClick={() => {
                  setSelectedMemberId(member.id);
                  showToast(`Switched active health locker to ${member.name} (${member.relationship})`, 'info');
                }}
                className={`p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer relative select-none flex items-center gap-3 ${
                  isSelected
                    ? 'border-primary bg-primary-50/70 shadow-md ring-2 ring-primary/30'
                    : 'border-borderLight bg-white hover:border-slate-300 hover:shadow-xs'
                }`}
              >
                {/* Active Selection Indicator Pill */}
                {isSelected && (
                  <span className="absolute top-2 right-2 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                  </span>
                )}

                <img
                  src={member.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'}
                  alt={member.name}
                  className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl object-cover ring-2 flex-shrink-0 transition-transform ${
                    isSelected ? 'ring-primary scale-105' : 'ring-slate-200'
                  }`}
                />

                <div className="truncate">
                  <div className="flex items-center gap-1.5">
                    <h4 className="font-bold text-navy text-xs sm:text-sm truncate">{member.name}</h4>
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-white text-primary border border-borderLight">
                      {member.relationship}
                    </span>
                    <span className="text-[11px] font-semibold text-danger">{member.bloodGroup}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ========================================================
          2. SELECTED MEMBER'S ACTIVE HEALTH INFORMATION VAULT
      ======================================================== */}
      <div className="bg-white rounded-3xl border border-borderLight shadow-card p-6 sm:p-8 space-y-6">
        {/* Profile Card Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-borderLight">
          <div className="flex items-center gap-4">
            <img
              src={activeMember.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'}
              alt={activeMember.name}
              className="w-16 h-16 rounded-2xl object-cover ring-4 ring-primary/20 shadow-md"
            />
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="text-xl sm:text-2xl font-black text-navy">{activeMember.name}</h3>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-primary-50 text-primary border border-borderLight">
                  {activeMember.relationship} • {activeMember.gender}
                </span>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-50 text-danger border border-rose-200">
                  Blood Group: {activeMember.bloodGroup}
                </span>
              </div>
              <p className="text-xs text-textSecondary mt-1">
                Age: <strong>{activeMember.age} Years</strong> • Universal Health ID: <span className="font-mono text-navy font-semibold">ABHA-8921-0428</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setProfileModalMember(activeMember)}
              leftIcon={<User className="w-4 h-4" />}
            >
              View Full Clinical Profile
            </Button>
          </div>
        </div>

        {/* Clinical Parameters Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <span className="text-[11px] font-semibold text-textSecondary flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5 text-rose-500" /> Blood Pressure
            </span>
            <span className="text-lg font-black text-navy mt-1 block">{currentDetails.vitals.bp}</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <span className="text-[11px] font-semibold text-textSecondary flex items-center gap-1.5">
              <Droplet className="w-3.5 h-3.5 text-sky-500" /> Fasting Sugar
            </span>
            <span className="text-lg font-black text-navy mt-1 block">{currentDetails.vitals.sugar}</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <span className="text-[11px] font-semibold text-textSecondary flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-500" /> Resting Pulse
            </span>
            <span className="text-lg font-black text-navy mt-1 block">{currentDetails.vitals.pulse}</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <span className="text-[11px] font-semibold text-textSecondary flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-primary" /> Body Weight
            </span>
            <span className="text-lg font-black text-navy mt-1 block">{currentDetails.vitals.weight}</span>
          </div>
        </div>

        {/* Clinical Summary & Consent Status */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50/70 border border-borderLight space-y-2 text-xs">
            <p className="font-bold text-navy uppercase tracking-wider text-[11px]">
              Chronic Conditions & Allergies
            </p>
            <p className="text-textSecondary">
              Conditions: <strong className="text-navy">{currentDetails.conditions}</strong>
            </p>
            <p className="text-textSecondary">
              Allergies: <strong className="text-rose-700">{currentDetails.allergies}</strong>
            </p>
            <p className="text-textSecondary">
              Primary Physician: <strong className="text-primary">{currentDetails.primaryDoctor}</strong>
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200/80 space-y-2 text-xs">
            <div className="flex items-center gap-2 text-emerald-900 font-bold">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>ABDM Sovereign Consent Authorization Active</span>
            </div>
            <p className="text-emerald-800 text-[11px] leading-relaxed">
              Family locker access is authorized under ABDM Consent Manager. You hold sovereign read, export, and emergency review privileges for this profile.
            </p>
          </div>
        </div>

        {/* Individual Medical Records Locker */}
        <div className="pt-2">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-extrabold text-navy uppercase tracking-wider flex items-center gap-2">
              <FolderLock className="w-4 h-4 text-primary" />
              {activeMember.name}'s Health Records ({currentDetails.records.length})
            </h4>
            <span className="text-xs text-textSecondary">End-to-End Encrypted Vault</span>
          </div>

          <div className="space-y-2.5">
            {currentDetails.records.map((rec) => (
              <div
                key={rec.id}
                className="p-3.5 rounded-2xl border border-borderLight hover:border-primary hover:bg-slate-50/50 transition-all flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2.5 rounded-xl bg-primary-50 text-primary border border-borderLight flex-shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="truncate">
                    <h5
                      onClick={() => setPreviewRecord(rec)}
                      className="font-bold text-navy text-xs sm:text-sm hover:text-primary cursor-pointer truncate"
                    >
                      {rec.fileName}
                    </h5>
                    <p className="text-[11px] text-textSecondary truncate">
                      {rec.provider} • Uploaded on {rec.uploadDate}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 flex-shrink-0">
                  <Badge variant={rec.verificationStatus} size="sm">
                    {rec.verificationStatus === 'provider_verified'
                      ? 'Provider Verified'
                      : rec.verificationStatus === 'verified'
                      ? 'Verified'
                      : 'Pending'}
                  </Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPreviewRecord(rec)}
                    leftIcon={<Eye className="w-3.5 h-3.5" />}
                  >
                    View
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ========================================================
          3. FULL PROFILE DETAIL MODAL
      ======================================================== */}
      {profileModalMember && (
        <Modal
          isOpen={!!profileModalMember}
          onClose={() => setProfileModalMember(null)}
          title={`Clinical Profile — ${profileModalMember.name} (${profileModalMember.relationship})`}
          description="Detailed health parameter profile and sovereign authorization settings"
        >
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-borderLight">
              <img
                src={profileModalMember.avatar}
                alt={profileModalMember.name}
                className="w-12 h-12 rounded-xl object-cover"
              />
              <div>
                <p className="font-extrabold text-navy text-sm">{profileModalMember.name}</p>
                <p className="text-textSecondary">
                  {profileModalMember.relationship} • {profileModalMember.gender} • {profileModalMember.age} Years Old
                </p>
                <p className="text-danger font-semibold mt-0.5">Blood Group: {profileModalMember.bloodGroup}</p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="font-bold text-navy block">ABDM Health Locker Privacy Settings</span>
              <p className="text-textSecondary leading-relaxed">
                Consent grant active until 2028. Digital signatures verified. You have full proxy management authorization to share records with hospitals during emergencies.
              </p>
            </div>

            <Button
              variant="primary"
              size="md"
              fullWidth
              onClick={() => setProfileModalMember(null)}
            >
              Close Profile View
            </Button>
          </div>
        </Modal>
      )}

      {/* ========================================================
          4. ADD MEMBER MODAL
      ======================================================== */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Link Family Member Account"
        description="Add a dependent or kin to manage their digital health locker under unified consent"
      >
        <form onSubmit={handleAddMember} className="space-y-4 text-xs">
          <div>
            <label className="font-bold text-navy block mb-1">Full Legal Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter full legal name"
              className="w-full px-3.5 py-2.5 bg-white border border-borderLight rounded-xl text-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-navy block mb-1">Relationship</label>
              <select
                value={relationship}
                onChange={(e) => setRelationship(e.target.value as any)}
                className="w-full px-3.5 py-2.5 bg-white border border-borderLight rounded-xl text-navy focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              >
                <option value="Father">Father</option>
                <option value="Mother">Mother</option>
                <option value="Brother">Brother</option>
                <option value="Sister">Sister</option>
                <option value="Spouse">Spouse</option>
                <option value="Child">Child</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-navy block mb-1">Blood Group</label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-borderLight rounded-xl text-navy focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-bold"
              >
                {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-navy block mb-1">Age (Years)</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="e.g. 24"
                className="w-full px-3.5 py-2.5 bg-white border border-borderLight rounded-xl text-navy focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
            <div>
              <label className="font-bold text-navy block mb-1">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-borderLight rounded-xl text-navy focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="pt-2">
            <Button type="submit" variant="primary" size="md" fullWidth>
              Link Member Account
            </Button>
          </div>
        </form>
      </Modal>

      {/* Record Preview Modal */}
      <DocumentPreviewModal
        record={previewRecord}
        isOpen={!!previewRecord}
        onClose={() => setPreviewRecord(null)}
      />
    </div>
  );
};
