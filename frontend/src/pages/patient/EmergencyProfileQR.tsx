import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import {
  mockEmergencyProfile,
  mockCurrentUser,
  mockActiveEmergencyToken,
  mockEmergencyDisclosureToggles,
  mockEmergencyAccessAudits,
  mockPatientMedications,
} from '../../data/mockData';
import {
  ShieldAlert,
  Download,
  Share2,
  Phone,
  Heart,
  AlertTriangle,
  QrCode,
  Printer,
  User,
  RefreshCw,
  XCircle,
  Eye,
  Sliders,
  History,
  Lock,
  FileCheck2,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { EmergencyService } from '../../services/api';
import {
  EmergencyTokenRecord,
  EmergencyDisclosureToggles,
  EmergencyAccessAuditItem,
} from '../../types';
import { Link } from 'react-router-dom';

export const EmergencyProfileQR: React.FC = () => {
  const [profile, setProfile] = useState(mockEmergencyProfile);
  const [tokenRecord, setTokenRecord] = useState<EmergencyTokenRecord>(mockActiveEmergencyToken);
  const [toggles, setToggles] = useState<EmergencyDisclosureToggles>(mockEmergencyDisclosureToggles);
  const [audits, setAudits] = useState<EmergencyAccessAuditItem[]>(mockEmergencyAccessAudits);

  const [togglesModalOpen, setTogglesModalOpen] = useState(false);
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [offlineExportWarningOpen, setOfflineExportWarningOpen] = useState(false);

  const { showToast } = useNotifications();

  useEffect(() => {
    EmergencyService.getActiveToken().then(setTokenRecord);
    EmergencyService.getDisclosureToggles().then(setToggles);
    EmergencyService.getAccessAudits().then(setAudits);
  }, []);

  // QR Rotation (Module 2)
  const handleRotateQR = async () => {
    try {
      const rotated = await EmergencyService.rotateToken();
      setTokenRecord({ ...rotated });
      showToast('Emergency QR token successfully rotated! Prior physical QR is now revoked.', 'success');
    } catch {
      showToast('Failed to rotate emergency token', 'error');
    }
  };

  // QR Revocation (Module 2)
  const handleRevokeQR = async () => {
    try {
      const revoked = await EmergencyService.revokeToken();
      setTokenRecord({ ...revoked });
      showToast('Emergency QR code revoked. Public access is currently disabled.', 'info');
    } catch {
      showToast('Failed to revoke emergency token', 'error');
    }
  };

  // Update Toggles
  const handleToggleChange = async (key: keyof EmergencyDisclosureToggles) => {
    const updated = { ...toggles, [key]: !toggles[key] };
    setToggles(updated);
    await EmergencyService.updateDisclosureToggles(updated);
    showToast('Emergency disclosure preferences updated', 'info');
  };

  const handleDownloadCardWithWarning = () => {
    setOfflineExportWarningOpen(true);
  };

  const handleConfirmPhysicalExport = () => {
    setOfflineExportWarningOpen(false);
    showToast('Printable Emergency SOS Health Card generated with security notice', 'success');
  };

  const handleShare = () => {
    if (tokenRecord.status !== 'active') {
      showToast('Cannot share revoked QR. Please rotate to generate a new active token.', 'error');
      return;
    }
    if (navigator.share) {
      navigator.share({
        title: 'Emergency Medical Profile - AAROVYA',
        text: 'Encrypted Emergency Break-Glass Link',
        url: tokenRecord.qrPayloadUrl,
      }).catch(() => { });
    } else {
      navigator.clipboard.writeText(tokenRecord.qrPayloadUrl);
      showToast('Emergency access link copied to clipboard', 'info');
    }
  };

  return (
    <div className="space-y-6 w-full min-w-0">
      <PageHeader
        title="Emergency Profile & SOS QR"
        subtitle="Share essential emergency details like blood group, allergies, and contacts with emergency responders."
        action={
          <>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Sliders className="w-4 h-4" />}
              onClick={() => setTogglesModalOpen(true)}
            >
              Disclosure Controls
            </Button>

            <Button
              variant="outline"
              size="sm"
              leftIcon={<History className="w-4 h-4" />}
              onClick={() => setAuditModalOpen(true)}
            >
              Access Audit ({audits.length})
            </Button>
          </>
        }
      />

      {/* Compact Sleek Emergency Alert Banner */}
      <div className="bg-gradient-to-r from-danger to-red-700 text-white px-4 py-3 sm:px-5 sm:py-3.5 rounded-2xl shadow-card flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="p-2 bg-white/20 rounded-xl flex-shrink-0">
            <ShieldAlert className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold tracking-tight">Protected Emergency QR Card</h2>
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${tokenRecord.status === 'active' ? 'bg-emerald-400 text-emerald-950' : 'bg-white text-danger'}`}>
                {tokenRecord.status.toUpperCase()} (#{tokenRecord.rotationCount})
              </span>
            </div>
            <p className="text-xs text-rose-100 mt-0.5">
              Responders must verify access before viewing your blood group, allergies, or emergency contacts.
            </p>
          </div>
        </div>

        <Link to="/emergency/access" target="_blank" className="flex-shrink-0">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<ExternalLink className="w-3.5 h-3.5" />}
            className="bg-white/15 hover:bg-white/25 text-white border-white/40 font-semibold text-xs"
          >
            Test ER Portal
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Left: Scannable Emergency QR Code Card */}
        <div className="xl:col-span-5 min-w-0 h-full bg-gradient-to-b from-rose-50/40 to-white rounded-2xl border-2 border-rose-200 border-t-4 border-t-emergency p-5 sm:p-6 shadow-card text-center flex flex-col items-center justify-between space-y-4">
          <div className="space-y-1 w-full">
            <div className="flex items-center justify-between text-xs text-textSecondary font-bold uppercase tracking-wider">
              <span>Emergency QR Code</span>
              <span className="text-primary font-mono">{tokenRecord.status}</span>
            </div>
            <h3 className="font-extrabold text-navy text-lg">{mockCurrentUser.name}</h3>
            <p className="text-xs text-textSecondary font-mono truncate max-w-xs mx-auto">
              Token: {tokenRecord.tokenId}
            </p>
          </div>

          {/* QR Code Container */}
          <div className="p-3.5 bg-white rounded-2xl border-2 border-slate-200 shadow-sm relative group inline-flex flex-col items-center mx-auto w-fit max-w-full">
            {tokenRecord.status === 'active' ? (
              <>
                <img
                  src={profile.qrCodeUrl}
                  alt="Emergency QR Code"
                  className="w-52 h-52 sm:w-56 sm:h-56 block object-contain rounded-lg"
                />
                <div className="mt-2 text-[11px] font-bold text-slate-600 flex items-center justify-center gap-1 whitespace-nowrap">
                  <Lock className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                  <span>Protected Emergency Access Code</span>
                </div>
              </>
            ) : (
              <div className="w-52 h-52 sm:w-56 sm:h-56 flex flex-col items-center justify-center bg-slate-50 rounded-xl border border-dashed border-rose-300 text-danger p-4 space-y-2">
                <XCircle className="w-10 h-10 text-danger" />
                <span className="font-bold text-xs">QR TOKEN REVOKED</span>
                <p className="text-[10px] text-textSecondary">
                  Scanning is disabled. Click "Rotate QR" below to reactivate emergency access.
                </p>
              </div>
            )}
          </div>

          {/* Rotation & Revocation Controls (Module 2) */}
          <div className="w-full flex items-center justify-center gap-2 pt-1 border-t border-borderLight">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
              onClick={handleRotateQR}
            >
              Rotate QR
            </Button>

            {tokenRecord.status === 'active' ? (
              <Button
                variant="ghost"
                size="sm"
                className="text-danger hover:bg-rose-50"
                leftIcon={<XCircle className="w-3.5 h-3.5" />}
                onClick={handleRevokeQR}
              >
                Revoke QR
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
                onClick={handleRotateQR}
              >
                Reactivate QR
              </Button>
            )}
          </div>

          {/* Action Buttons: Download & Share */}
          <div className="w-full flex items-center gap-3 pt-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={handleDownloadCardWithWarning}
              leftIcon={<Download className="w-4 h-4" />}
            >
              Print Card
            </Button>
            <Button
              variant="primary"
              size="sm"
              className="flex-1"
              onClick={handleShare}
              leftIcon={<Share2 className="w-4 h-4" />}
            >
              Share Link
            </Button>
          </div>

          <Button
            variant="outline"
            size="sm"
            fullWidth
            className="border-rose-200 text-rose-700 hover:bg-rose-50 font-bold"
            onClick={() => window.open(`/emergency/access?token=${tokenRecord.tokenId}`, '_blank')}
            leftIcon={<ExternalLink className="w-4 h-4 text-rose-600" />}
          >
            Test Clinician Break-Glass Portal
          </Button>
        </div>

        {/* Right: Emergency Details Card */}
        <div className="xl:col-span-7 min-w-0 h-full bg-white rounded-2xl border-2 border-borderLight border-t-4 border-t-primary p-5 sm:p-6 shadow-card flex flex-col space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-borderLight pb-3">
            <div>
              <h3 className="font-bold text-textPrimary text-base">
                Shared Emergency Summary
              </h3>
              <p className="text-[13px] text-textSecondary mt-0.5">
                Key health facts shown to verified emergency responders
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Sliders className="w-3.5 h-3.5" />}
              onClick={() => setTogglesModalOpen(true)}
              className="text-xs flex-shrink-0"
            >
              Edit Disclosures
            </Button>
          </div>

          {/* Vitals Grid based on Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-stretch">
            {/* Blood Group */}
            <div className="h-full p-4 rounded-2xl bg-rose-50/70 border-2 border-rose-200 border-t-4 border-t-rose-600 text-center flex flex-col items-center justify-between">
              <span className="text-xs font-bold text-rose-800 uppercase tracking-wider leading-none">
                Blood Group
              </span>
              <span className="flex-1 flex items-center justify-center my-2 min-h-[2.5rem] text-2xl font-extrabold text-danger leading-tight">
                {toggles.showBloodGroup ? profile.bloodGroup : 'Restricted'}
              </span>
              <span className="text-xs text-rose-700 font-medium leading-none">
                Donor Compatible
              </span>
            </div>

            {/* Allergies */}
            <div className="h-full p-4 rounded-2xl bg-amber-50/70 border-2 border-amber-200 border-t-4 border-t-amber-500 text-center flex flex-col items-center justify-between">
              <span className="text-xs font-bold text-amber-800 uppercase tracking-wider leading-none">
                Allergies
              </span>
              <span className="flex-1 flex items-center justify-center my-2 min-h-[2.5rem] text-[13.5px] font-bold text-amber-950 leading-snug">
                {toggles.showAllergies ? profile.allergies.join(', ') : 'Hidden'}
              </span>
              <span className="text-xs text-amber-700 font-medium leading-none">
                Allergy Alert
              </span>
            </div>

            {/* Medical Conditions */}
            <div className="h-full p-4 rounded-2xl bg-sky-50/70 border-2 border-sky-200 border-t-4 border-t-sky-600 text-center flex flex-col items-center justify-between">
              <span className="text-xs font-bold text-sky-800 uppercase tracking-wider leading-none">
                Conditions
              </span>
              <span className="flex-1 flex items-center justify-center my-2 min-h-[2.5rem] text-[13.5px] font-bold text-sky-950 leading-snug">
                {toggles.showChronicConditions ? profile.conditions.join(', ') : 'Hidden'}
              </span>
              <span className="text-xs text-sky-700 font-medium leading-none">
                Ongoing Care
              </span>
            </div>
          </div>

          {/* Active Medications */}
          <div className="space-y-2 text-[13px]">
            <span className="font-bold text-textPrimary text-xs uppercase tracking-wider block">
              Current Medications
            </span>
            {toggles.showCurrentMedications ? (
              <div className="p-3.5 bg-indigo-50/40 rounded-xl border border-indigo-200 flex flex-wrap gap-2">
                {mockPatientMedications.filter((m) => m.status === 'active').map((med, idx) => {
                  const medColors = [
                    'bg-sky-50 border-sky-200 text-sky-900',
                    'bg-violet-50 border-violet-200 text-violet-900',
                    'bg-teal-50 border-teal-200 text-teal-900',
                  ];
                  return (
                    <span key={med.id} className={`px-3 py-1 rounded-lg border font-bold ${medColors[idx % medColors.length]}`}>
                      {med.name} ({med.strength})
                    </span>
                  );
                })}
              </div>
            ) : (
              <p className="text-textSecondary italic">Medication disclosure restricted by patient preference.</p>
            )}
          </div>

          {/* Emergency Contacts List */}
          <div className="space-y-3 pt-1">
            <h4 className="text-xs font-bold uppercase tracking-wider text-textPrimary">
              Emergency Contacts
            </h4>

            {toggles.showEmergencyContacts &&
              profile.emergencyContacts.map((contact, idx) => {
                const contactStyles = [
                  { box: 'bg-emerald-50/45 border-emerald-200 border-l-emerald-600', badge: 'bg-emerald-100 border-emerald-200 text-emerald-900' },
                  { box: 'bg-sky-50/45 border-sky-200 border-l-sky-600', badge: 'bg-sky-100 border-sky-200 text-sky-900' },
                  { box: 'bg-amber-50/45 border-amber-200 border-l-amber-500', badge: 'bg-amber-100 border-amber-200 text-amber-900' },
                ];
                const style = contactStyles[idx % contactStyles.length];
                return (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-xl border-2 border-l-4 ${style.box} flex flex-wrap items-center justify-between gap-3 text-sm`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-textPrimary">{contact.name}</span>
                        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${style.badge}`}>
                          {contact.relationship}
                        </span>
                      </div>
                      <p className="text-[13px] text-textSecondary mt-0.5 font-mono">{contact.phone}</p>
                    </div>

                    <a
                      href={`tel:${contact.phone}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors flex-shrink-0"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Call</span>
                    </a>
                  </div>
                );
              })}
          </div>

          {/* Special Paramedic Instructions */}
          <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-[13px] text-amber-950">
            <strong className="font-bold">Emergency Notes: </strong>
            {profile.emergencyNotes}
          </div>
        </div>
      </div>

      {/* Disclosure Controls Modal (Module 2) */}
      <Modal
        isOpen={togglesModalOpen}
        onClose={() => setTogglesModalOpen(false)}
        title="Patient-Controlled Emergency Disclosure Preferences"
        description="Select which personal medical records are revealed during break-glass emergency trauma triage"
      >
        <div className="space-y-3 text-xs">
          {[
            { key: 'showBloodGroup', label: 'Blood Group & Rh Typing', desc: 'Crucial for immediate emergency blood transfusions.' },
            { key: 'showAllergies', label: 'Severe Drug & Food Allergies', desc: 'Prevents administering contraindicated medications (e.g. penicillin).' },
            { key: 'showChronicConditions', label: 'Chronic Medical Conditions', desc: 'Discloses asthma, hypertension, or diabetes status.' },
            { key: 'showCurrentMedications', label: 'Active Life-Saving Pharmaceuticals', desc: 'Reveals active blood thinners or beta-blockers.' },
            { key: 'showEmergencyContacts', label: 'Emergency Contacts (Next of Kin)', desc: 'Allows trauma staff to notify family immediately.' },
            { key: 'showOrganDonor', label: 'Organ Donor Pledge Status', desc: 'Displays voluntary donor registry authorization.' },
            { key: 'showAdvanceDirectives', label: 'Advance Directives / DNR Orders', desc: 'Discloses verified legal living will preferences.' },
          ].map((item) => (
            <div
              key={item.key}
              onClick={() => handleToggleChange(item.key as any)}
              className="p-3 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 flex items-center justify-between cursor-pointer transition-colors"
            >
              <div>
                <span className="font-bold text-navy block">{item.label}</span>
                <p className="text-[11px] text-textSecondary">{item.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={(toggles as any)[item.key]}
                onChange={() => { }} // Handled by parent div
                className="w-4 h-4 rounded text-primary"
              />
            </div>
          ))}

          <div className="flex justify-end pt-2 border-t border-borderLight">
            <Button variant="primary" size="sm" onClick={() => setTogglesModalOpen(false)}>
              Save Disclosure Preferences
            </Button>
          </div>
        </div>
      </Modal>

      {/* Emergency Access Audit History Modal (Module 4) */}
      <Modal
        isOpen={auditModalOpen}
        onClose={() => setAuditModalOpen(false)}
        title="Emergency Access Audit Trail"
        description="Transparent immutable record of all professionals who accessed your emergency profile"
      >
        <div className="space-y-3 text-xs">
          {audits.map((a) => (
            <div key={a.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-bold text-navy text-sm">{a.clinicianName}</span>
                  <span className="text-[11px] text-textSecondary block">{a.clinicianRole} • {a.organization}</span>
                </div>
                <Badge variant={a.status === 'granted' ? 'verified' : 'neutral'} size="sm">
                  {a.status.toUpperCase()}
                </Badge>
              </div>

              <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                <span className="font-bold text-navy block text-[11px]">Clinical Justification Provided:</span>
                <p className="text-textSecondary text-[11px] italic">"{a.justification}"</p>
              </div>

              <div className="flex flex-wrap items-center justify-between text-[10px] text-textSecondary pt-1 border-t border-slate-200">
                <span>Access Granted: <strong>{a.timestamp}</strong></span>
                <span>Session Duration: <strong>{a.sessionDurationMinutes} mins</strong></span>
                <span>Expired: <strong>{a.accessExpiredAt}</strong></span>
              </div>
            </div>
          ))}

          <div className="flex justify-end pt-2 border-t border-borderLight">
            <Button variant="outline" size="sm" onClick={() => setAuditModalOpen(false)}>
              Close Audit History
            </Button>
          </div>
        </div>
      </Modal>

      {/* Offline Export Warning Modal (Module 2) */}
      <Modal
        isOpen={offlineExportWarningOpen}
        onClose={() => setOfflineExportWarningOpen(false)}
        title="Offline Printable Health Card Warning"
        description="Important legal notice regarding physical paper and plastic card security"
      >
        <div className="space-y-4 text-xs">
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 space-y-2">
            <div className="flex items-center gap-2 font-bold text-sm text-amber-900">
              <AlertTriangle className="w-5 h-5 text-amber-700" />
              <span>Physical Cards Cannot Be Revoked Remotely</span>
            </div>
            <p className="text-xs leading-relaxed">
              If you print this emergency health card or save it offline, anyone who physically finds your wallet will be able to see the printed details.
            </p>
            <p className="text-[11px] leading-relaxed">
              However, the dynamic QR code on the card will still require the scanning first responder to authenticate with verified medical credentials and complete break-glass authorization.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-borderLight">
            <Button variant="ghost" size="sm" onClick={() => setOfflineExportWarningOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleConfirmPhysicalExport}>
              I Understand, Export Printable Card
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
