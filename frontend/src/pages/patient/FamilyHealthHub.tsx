import React, { useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Tabs } from '../../components/common/Tabs';
import {
  mockFamilyMembers,
  mockHealthRecords,
  mockGuardians,
  mockDependents,
  mockCaregiverInvitations,
} from '../../data/mockData';
import {
  FamilyMember,
  HealthRecord,
  GuardianRecord,
  DependentRecord,
  CaregiverInvitation,
} from '../../types';
import {
  Users,
  Plus,
  ShieldCheck,
  Heart,
  User,
  FolderLock,
  FileText,
  Calendar,
  CheckCircle2,
  Lock,
  Activity,
  Droplet,
  Trash2,
  ShieldAlert,
  ArrowRight,
  UserPlus,
  Send,
  AlertTriangle,
} from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { GuardianService } from '../../services/api';
import { DocumentPreviewModal } from '../../components/records/DocumentPreviewModal';

export const FamilyHealthHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'members' | 'guardians' | 'dependents' | 'caregivers'>('members');
  const [members, setMembers] = useState<FamilyMember[]>(mockFamilyMembers);
  const [guardians, setGuardians] = useState<GuardianRecord[]>(mockGuardians);
  const [dependents, setDependents] = useState<DependentRecord[]>(mockDependents);
  const [caregivers, setCaregivers] = useState<CaregiverInvitation[]>(mockCaregiverInvitations);

  const [selectedMemberId, setSelectedMemberId] = useState<string>(mockFamilyMembers[0].id);
  const [previewRecord, setPreviewRecord] = useState<HealthRecord | null>(null);

  // Modals
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
  const [isAddGuardianModalOpen, setIsAddGuardianModalOpen] = useState(false);
  const [isAddCaregiverModalOpen, setIsAddCaregiverModalOpen] = useState(false);

  // Form states - Member
  const [memberName, setMemberName] = useState('');
  const [memberRelation, setMemberRelation] = useState<FamilyMember['relationship']>('Sister');
  const [memberBloodGroup, setMemberBloodGroup] = useState('B+');
  const [memberAge, setMemberAge] = useState('24');
  const [memberGender, setMemberGender] = useState('Female');

  // Form states - Guardian
  const [guardianName, setGuardianName] = useState('');
  const [guardianRelation, setGuardianRelation] = useState<GuardianRecord['relation']>('Parent');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [guardianEmail, setGuardianEmail] = useState('');
  const [permView, setPermView] = useState(true);
  const [permBook, setPermBook] = useState(true);
  const [permEmergency, setPermEmergency] = useState(true);
  const [permDownload, setPermDownload] = useState(false);

  // Form states - Caregiver
  const [caregiverName, setCaregiverName] = useState('');
  const [caregiverEmail, setCaregiverEmail] = useState('');
  const [caregiverRole, setCaregiverRole] = useState<'Nurse' | 'Family Caregiver' | 'Home Health Aide'>('Nurse');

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
    if (!memberName.trim()) return;

    const newMember: FamilyMember = {
      id: `fam-${Date.now()}`,
      name: memberName.trim(),
      relationship: memberRelation,
      bloodGroup: memberBloodGroup,
      age: parseInt(memberAge) || 25,
      gender: memberGender,
      recordCount: 3,
      authorizedAccess: true,
      avatar:
        memberGender === 'Female'
          ? 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200'
          : 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
    };

    setMembers([...members, newMember]);
    setSelectedMemberId(newMember.id);
    setIsAddMemberModalOpen(false);
    setMemberName('');
    showToast(`Linked ${newMember.name} (${memberRelation}) with verified sovereign access.`, 'success');
  };

  const handleAddGuardian = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guardianName.trim()) return;

    // RULE: Guardians must NEVER receive automatic unrestricted access (approveSharing and editProfile stay false)
    const newG = await GuardianService.addGuardian({
      name: guardianName.trim(),
      relation: guardianRelation,
      phone: guardianPhone,
      email: guardianEmail,
      authorityProofDocument: 'Parental_Authority_Proof.pdf',
      delegatedPermissions: {
        viewRecords: permView,
        bookAppointments: permBook,
        emergencyAccess: permEmergency,
        downloadReports: permDownload,
        approveSharing: false, // Protected
        editProfile: false,    // Protected
      },
    });

    setGuardians([newG, ...guardians]);
    setIsAddGuardianModalOpen(false);
    setGuardianName('');
    showToast(`Guardian authorization for ${newG.name} submitted for clinical verification.`, 'success');
  };

  const handleRevokeGuardian = async (id: string, name: string) => {
    await GuardianService.revokeGuardian(id);
    setGuardians(guardians.filter((g) => g.id !== id));
    showToast(`Guardian authorization revoked immediately for ${name}.`, 'success');
  };

  const handleTransitionIndependence = async (dependentId: string, name: string) => {
    await GuardianService.transitionDependentToIndependence(dependentId);
    setDependents(
      dependents.map((d) => (d.id === dependentId ? { ...d, sovereignLockerSeparated: true, transitionEligible: false } : d))
    );
    showToast(`Transition completed: ${name} now has an independent sovereign AAROVYA locker.`, 'success');
  };

  const handleInviteCaregiver = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caregiverEmail.trim()) return;

    const newCg = await GuardianService.inviteCaregiver({
      inviteeName: caregiverName.trim() || 'Caregiver',
      inviteeEmail: caregiverEmail.trim(),
      role: caregiverRole,
    });

    setCaregivers([newCg, ...caregivers]);
    setIsAddCaregiverModalOpen(false);
    setCaregiverName('');
    setCaregiverEmail('');
    showToast(`Caregiver invitation sent to ${newCg.inviteeEmail}`, 'success');
  };

  return (
    <div className="space-y-6 w-full">
      <PageHeader
        title="Patient Profile & Guardian Hub"
        subtitle="Manage unified medical lockers, structured health history, guardian delegations, and caregiver access"
        action={
          <div className="flex items-center gap-2">
            {activeTab === 'members' && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsAddMemberModalOpen(true)}
                leftIcon={<Plus className="w-4 h-4" />}
              >
                Add Family Member
              </Button>
            )}
            {activeTab === 'guardians' && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsAddGuardianModalOpen(true)}
                leftIcon={<UserPlus className="w-4 h-4" />}
              >
                Add Guardian
              </Button>
            )}
            {activeTab === 'caregivers' && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsAddCaregiverModalOpen(true)}
                leftIcon={<Send className="w-4 h-4" />}
              >
                Invite Caregiver
              </Button>
            )}
          </div>
        }
      />

      {/* Navigation Tabs */}
      <Tabs
        tabs={[
          { id: 'members', label: 'Family Lockers', count: members.length, icon: <Users className="w-4 h-4" /> },
          { id: 'guardians', label: 'Guardian Management', count: guardians.length, icon: <ShieldCheck className="w-4 h-4" /> },
          { id: 'dependents', label: 'Dependents & Transition', count: dependents.length, icon: <User className="w-4 h-4" /> },
          { id: 'caregivers', label: 'Caregiver Delegations', count: caregivers.length, icon: <Heart className="w-4 h-4" /> },
        ]}
        activeTab={activeTab}
        onChange={(t) => setActiveTab(t as any)}
      />

      {/* ========================================================
          TAB 1: FAMILY LOCKERS & STRUCTURED HEALTH HISTORY
      ======================================================== */}
      {activeTab === 'members' && (
        <div className="space-y-6">
          {/* Member selector bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-stretch">
            {members.map((m) => {
              const isSelected = m.id === selectedMemberId;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMemberId(m.id)}
                  className={`p-3.5 rounded-2xl border-[1.5px] text-left transition-all flex items-center gap-3 ${
                    isSelected
                      ? 'bg-primary-50 border-primary text-primary shadow-card ring-2 ring-primary/20'
                      : 'bg-surface border-borderLight text-navy hover:bg-surfaceElevated shadow-xs'
                  }`}
                >
                  <img
                    src={m.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'}
                    alt={m.name}
                    className="w-10 h-10 rounded-xl object-cover ring-2 ring-white flex-shrink-0"
                  />
                  <div className="min-w-0">
                    <h4 className="font-bold text-xs truncate text-navy">{m.name}</h4>
                    <span className="text-[10px] text-textSecondary block">{m.relationship} · {m.age}y</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Member Health Details */}
          <div className="bg-surface rounded-3xl border-[1.5px] border-borderLight border-t-[3px] border-t-primary p-6 shadow-card space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-borderLight gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-extrabold text-navy">{activeMember.name}</h3>
                  <Badge variant="verified">ABDM Verified</Badge>
                </div>
                <p className="text-xs text-textSecondary mt-0.5">
                  Relationship: <strong>{activeMember.relationship}</strong> · Age: {activeMember.age} · Blood: {activeMember.bloodGroup}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-primary bg-primary-50 px-3 py-1.5 rounded-xl border border-borderLight">
                  {activeMember.recordCount} Encrypted Records
                </span>
              </div>
            </div>

            {/* Vitals Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 items-stretch">
              <div className="p-4 rounded-2xl bg-rose-50/75 border-[1.5px] border-rose-200 text-center">
                <Activity className="w-5 h-5 text-rose-600 mx-auto mb-1" />
                <span className="text-[10px] font-bold text-rose-900 uppercase">Blood Pressure</span>
                <p className="text-sm font-extrabold text-navy mt-0.5">{currentDetails.vitals.bp}</p>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50/75 border-[1.5px] border-emerald-200 text-center">
                <Heart className="w-5 h-5 text-primary mx-auto mb-1" />
                <span className="text-[10px] font-bold text-emerald-900 uppercase">Pulse Rate</span>
                <p className="text-sm font-extrabold text-navy mt-0.5">{currentDetails.vitals.pulse}</p>
              </div>
              <div className="p-4 rounded-2xl bg-sky-50/75 border-[1.5px] border-sky-200 text-center">
                <Droplet className="w-5 h-5 text-sky-600 mx-auto mb-1" />
                <span className="text-[10px] font-bold text-sky-900 uppercase">Blood Glucose</span>
                <p className="text-sm font-extrabold text-navy mt-0.5">{currentDetails.vitals.sugar}</p>
              </div>
              <div className="p-4 rounded-2xl bg-amber-50/75 border-[1.5px] border-amber-200 text-center">
                <User className="w-5 h-5 text-amber-600 mx-auto mb-1" />
                <span className="text-[10px] font-bold text-amber-900 uppercase">Weight</span>
                <p className="text-sm font-extrabold text-navy mt-0.5">{currentDetails.vitals.weight}</p>
              </div>
            </div>

            {/* Structured History */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-surfaceElevated border-[1.5px] border-borderLight border-l-4 border-l-primary space-y-1">
                <span className="font-bold text-navy text-[11px] uppercase tracking-wider block">Chronic Conditions</span>
                <p className="text-textSecondary">{currentDetails.conditions}</p>
              </div>
              <div className="p-4 rounded-2xl bg-surfaceElevated border-[1.5px] border-borderLight border-l-4 border-l-amber-500 space-y-1">
                <span className="font-bold text-navy text-[11px] uppercase tracking-wider block">Known Allergies</span>
                <p className="text-textSecondary">{currentDetails.allergies}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 2: GUARDIAN MANAGEMENT (RULE: NO AUTO UNRESTRICTED ACCESS)
      ======================================================== */}
      {activeTab === 'guardians' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="font-bold block">Patient Sovereignty Directive:</strong>
              Guardians receive only strictly bounded delegated permissions (viewing records, booking visits, emergency access). They can NEVER automatically alter patient identity records or approve blanket data re-sharing without patient consent.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            {guardians.map((g) => (
              <div key={g.id} className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-extrabold text-navy text-base">{g.name}</h4>
                    <span className="text-xs text-textSecondary font-medium">{g.relation}</span>
                  </div>
                  <Badge variant={g.verificationStatus === 'verified' ? 'verified' : 'pending'}>
                    {g.verificationStatus === 'verified' ? 'Verified Authority' : 'Pending Verification'}
                  </Badge>
                </div>

                <div className="text-xs text-textSecondary space-y-1 border-y border-borderLight py-3">
                  <p>Contact: <strong className="text-navy">{g.phone}</strong></p>
                  <p>Authority Document: <strong className="text-primary">{g.authorityProofDocument}</strong></p>
                  <p>Authorized On: {g.grantedDate}</p>
                </div>

                {/* Bounded Permissions List */}
                <div className="space-y-1.5 text-xs">
                  <span className="font-bold text-navy text-[11px] uppercase tracking-wider block">Delegated Access Scope:</span>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                    <span className={`px-2 py-1 rounded-lg ${g.delegatedPermissions.viewRecords ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-400'}`}>
                      {g.delegatedPermissions.viewRecords ? '✓ View Records' : '✕ View Records'}
                    </span>
                    <span className={`px-2 py-1 rounded-lg ${g.delegatedPermissions.bookAppointments ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-400'}`}>
                      {g.delegatedPermissions.bookAppointments ? '✓ Book Visits' : '✕ Book Visits'}
                    </span>
                    <span className={`px-2 py-1 rounded-lg ${g.delegatedPermissions.emergencyAccess ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-400'}`}>
                      {g.delegatedPermissions.emergencyAccess ? '✓ Emergency SOS' : '✕ Emergency SOS'}
                    </span>
                    <span className="px-2 py-1 rounded-lg bg-rose-50 text-rose-800">
                      ✕ Unrestricted Share (Restricted)
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRevokeGuardian(g.id, g.name)}
                    leftIcon={<Trash2 className="w-3.5 h-3.5 text-danger" />}
                    className="text-danger hover:bg-rose-50"
                  >
                    Revoke Authority
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 3: DEPENDENTS & TRANSITION TO INDEPENDENCE
      ======================================================== */}
      {activeTab === 'dependents' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <div>
              <strong className="font-bold block">Transition to Independence:</strong>
              When a dependent child reaches statutory age (18 years), they become eligible to transition their medical locker to an independent sovereign account. Guardianship access is gracefully transferred.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            {dependents.map((dep) => (
              <div key={dep.id} className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-extrabold text-navy text-base">{dep.name}</h4>
                    <p className="text-xs text-textSecondary">{dep.relationship} · DOB: {dep.dateOfBirth}</p>
                  </div>
                  {dep.sovereignLockerSeparated ? (
                    <Badge variant="verified">Independent Account</Badge>
                  ) : dep.transitionEligible ? (
                    <Badge variant="info">Eligible for 18+ Transition</Badge>
                  ) : (
                    <Badge variant="neutral">Under Guardianship</Badge>
                  )}
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-textSecondary">
                  {dep.sovereignLockerSeparated ? (
                    <span>Locker has been successfully transitioned to the patient's sovereign custody.</span>
                  ) : dep.transitionEligible ? (
                    <span className="text-primary font-semibold">
                      Patient has reached legal adulthood. You may initiate a 1-click transition to grant them full sovereign control of their records.
                    </span>
                  ) : (
                    <span>Records under authorized parental care. Medical records count: {dep.recordCount}.</span>
                  )}
                </div>

                {dep.transitionEligible && !dep.sovereignLockerSeparated && (
                  <div className="pt-2 flex justify-end">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleTransitionIndependence(dep.id, dep.name)}
                      rightIcon={<ArrowRight className="w-4 h-4" />}
                    >
                      Transition to Independence
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 4: CAREGIVER INVITATIONS & DELEGATED PERMISSIONS
      ======================================================== */}
      {activeTab === 'caregivers' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            {caregivers.map((cg) => (
              <div key={cg.id} className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-extrabold text-navy text-base">{cg.inviteeName}</h4>
                    <p className="text-xs text-textSecondary">{cg.role} · {cg.inviteeEmail}</p>
                  </div>
                  <Badge variant={cg.status === 'accepted' ? 'verified' : 'pending'}>
                    {cg.status === 'accepted' ? 'Active Access' : 'Invitation Sent'}
                  </Badge>
                </div>

                <div className="text-xs text-textSecondary space-y-1">
                  <p>Invited: {cg.invitedAt}</p>
                  <p>Scope: <strong className="text-navy">View Records & Emergency SOS</strong></p>
                </div>

                <div className="pt-2 flex justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      await GuardianService.revokeCaregiver(cg.id);
                      setCaregivers(caregivers.map(c => c.id === cg.id ? { ...c, status: 'revoked' } : c));
                      showToast('Caregiver delegation revoked.', 'success');
                    }}
                    className="text-danger hover:bg-rose-50"
                  >
                    Revoke Delegation
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Guardian Modal */}
      <Modal isOpen={isAddGuardianModalOpen} onClose={() => setIsAddGuardianModalOpen(false)} title="Authorize Legal Guardian">
        <form onSubmit={handleAddGuardian} className="space-y-4">
          <Input label="Guardian Full Name" isRequired value={guardianName} onChange={(e) => setGuardianName(e.target.value)} placeholder="e.g. Robert Jenkins" />
          <Select
            label="Legal Relationship"
            value={guardianRelation}
            onChange={(e) => setGuardianRelation(e.target.value as any)}
            options={[
              { value: 'Parent', label: 'Parent' },
              { value: 'Legal Guardian', label: 'Legal Guardian' },
              { value: 'Court Appointed', label: 'Court Appointed' },
              { value: 'Healthcare Power of Attorney', label: 'Healthcare Power of Attorney' },
            ]}
          />
          <Input label="Guardian Phone" isRequired value={guardianPhone} onChange={(e) => setGuardianPhone(e.target.value)} placeholder="+91 98221 12345" />
          <Input label="Guardian Email" type="email" value={guardianEmail} onChange={(e) => setGuardianEmail(e.target.value)} placeholder="guardian@example.com" />

          <div className="space-y-2 pt-2 border-t border-borderLight">
            <span className="text-xs font-bold text-navy block">Permitted Bounded Delegations:</span>
            <label className="flex items-center gap-2 text-xs text-navy">
              <input type="checkbox" checked={permView} onChange={(e) => setPermView(e.target.checked)} className="rounded text-primary" />
              <span>Allow viewing verified diagnostic reports</span>
            </label>
            <label className="flex items-center gap-2 text-xs text-navy">
              <input type="checkbox" checked={permBook} onChange={(e) => setPermBook(e.target.checked)} className="rounded text-primary" />
              <span>Allow scheduling clinical appointments</span>
            </label>
            <label className="flex items-center gap-2 text-xs text-navy">
              <input type="checkbox" checked={permEmergency} onChange={(e) => setPermEmergency(e.target.checked)} className="rounded text-primary" />
              <span>Allow accessing Emergency SOS card</span>
            </label>
          </div>

          <div className="pt-4 flex justify-end gap-2">
            <Button variant="outline" size="sm" type="button" onClick={() => setIsAddGuardianModalOpen(false)}>Cancel</Button>
            <Button variant="primary" size="sm" type="submit">Authorize Guardian</Button>
          </div>
        </form>
      </Modal>

      {/* Invite Caregiver Modal */}
      <Modal isOpen={isAddCaregiverModalOpen} onClose={() => setIsAddCaregiverModalOpen(false)} title="Invite Healthcare Caregiver">
        <form onSubmit={handleInviteCaregiver} className="space-y-4">
          <Input label="Caregiver Name" isRequired value={caregiverName} onChange={(e) => setCaregiverName(e.target.value)} placeholder="e.g. Nurse Anita Deshmukh" />
          <Input label="Caregiver Email Address" type="email" isRequired value={caregiverEmail} onChange={(e) => setCaregiverEmail(e.target.value)} placeholder="caregiver@domain.com" />
          <Select
            label="Caregiver Role"
            value={caregiverRole}
            onChange={(e) => setCaregiverRole(e.target.value as any)}
            options={[
              { value: 'Nurse', label: 'Registered Nurse' },
              { value: 'Family Caregiver', label: 'Family Caregiver' },
              { value: 'Home Health Aide', label: 'Home Health Aide' },
            ]}
          />
          <div className="pt-4 flex justify-end gap-2">
            <Button variant="outline" size="sm" type="button" onClick={() => setIsAddCaregiverModalOpen(false)}>Cancel</Button>
            <Button variant="primary" size="sm" type="submit" leftIcon={<Send className="w-3.5 h-3.5" />}>Send Invitation</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
