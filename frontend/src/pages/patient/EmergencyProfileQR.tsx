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
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(tokenRecord.qrPayloadUrl);
      showToast('Opaque emergency access link copied to clipboard', 'info');
    }
  };

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Emergency Profile & Opaque Break-Glass QR"
          subtitle="Privacy-preserving, opaque cryptographic emergency tokens for first responders and ER trauma specialists"
        />

        <div className="flex items-center gap-2 self-start sm:self-auto">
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
        </div>
      </div>

      {/* Red Emergency Alert Header with Token Status */}
      <div className="bg-gradient-to-r from-danger to-red-700 text-white p-6 rounded-3xl shadow-elevated flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/20 rounded-2xl backdrop-blur flex-shrink-0">
            <ShieldAlert className="w-8 h-8 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-black uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
                Cryptographic Break-Glass Security
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${tokenRecord.status === 'active' ? 'bg-emerald-400 text-emerald-950' : 'bg-white text-danger'}`}>
                TOKEN: {tokenRecord.status.toUpperCase()} (ROTATION #{tokenRecord.rotationCount})
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">Opaque Emergency Access Portal</h2>
            <p className="text-xs sm:text-sm text-rose-100 mt-0.5 max-w-2xl">
              Possession of this QR code does NOT grant immediate access. Emergency personnel must authenticate, complete MFA, and furnish explicit legal justification to view your minimum-necessary emergency dataset.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <Link to="/emergency/access" target="_blank">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<ExternalLink className="w-4 h-4" />}
              className="bg-white/10 hover:bg-white/20 text-white border-white/30 backdrop-blur font-bold"
            >
              Test ER Portal
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left: Opaque Scannable QR Code Card */}
        <div className="md:col-span-5 bg-white rounded-3xl border border-borderLight p-6 shadow-card text-center flex flex-col items-center justify-between space-y-4">
          <div className="space-y-1 w-full">
            <div className="flex items-center justify-between text-[11px] text-textSecondary font-bold uppercase tracking-wider">
              <span>Dynamic Opaque Barcode</span>
              <span className="text-primary font-mono">{tokenRecord.status}</span>
            </div>
            <h3 className="font-extrabold text-navy text-lg">{mockCurrentUser.name}</h3>
            <p className="text-xs text-textSecondary font-mono truncate max-w-xs mx-auto">
              Token: {tokenRecord.tokenId}
            </p>
          </div>

          {/* QR Code Container */}
          <div className="p-4 bg-white rounded-2xl border-2 border-slate-200 shadow-sm relative group w-full max-w-xs">
            {tokenRecord.status === 'active' ? (
              <>
                <img
                  src={profile.qrCodeUrl}
                  alt="Emergency Opaque QR Code"
                  className="w-48 h-48 mx-auto object-contain"
                />
                <div className="mt-2 text-[10px] font-bold text-slate-500 uppercase flex items-center justify-center gap-1">
                  <Lock className="w-3 h-3 text-emerald-600" />
                  <span>Single-Use Opaque Token Protected</span>
                </div>
              </>
            ) : (
              <div className="w-48 h-48 mx-auto flex flex-col items-center justify-center bg-slate-50 rounded-xl border border-dashed border-rose-300 text-danger p-4 space-y-2">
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

        {/* Right: Minimum-Necessary Emergency Dataset Disclosed to ER */}
        <div className="md:col-span-7 bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-5">
          <div className="flex items-center justify-between border-b border-borderLight pb-3">
            <div>
              <h3 className="font-extrabold text-navy text-sm uppercase tracking-wider">
                Patient-Curated Emergency Dataset
              </h3>
              <p className="text-xs text-textSecondary mt-0.5">
                Parameters revealed to verified ER clinicians during break-glass trauma triage
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Sliders className="w-3.5 h-3.5" />}
              onClick={() => setTogglesModalOpen(true)}
              className="text-xs"
            >
              Edit Disclosures
            </Button>
          </div>

          {/* Vitals Grid based on Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Blood Group */}
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-center space-y-1">
              <span className="text-[10px] font-bold text-rose-800 uppercase tracking-wider block">
                Blood Group
              </span>
              <span className="text-2xl font-black text-danger block">
                {toggles.showBloodGroup ? profile.bloodGroup : 'Restricted'}
              </span>
              <span className="text-[10px] text-rose-700">Universal Compatible</span>
            </div>

            {/* Allergies */}
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-center space-y-1">
              <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">
                Critical Allergies
              </span>
              <span className="text-xs font-bold text-amber-950 block">
                {toggles.showAllergies ? profile.allergies.join(', ') : 'Restricted by Patient'}
              </span>
              <span className="text-[10px] text-amber-700">Anaphylaxis Risk Alert</span>
            </div>

            {/* Medical Conditions */}
            <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 text-center space-y-1">
              <span className="text-[10px] font-bold text-sky-800 uppercase tracking-wider block">
                Chronic Conditions
              </span>
              <span className="text-xs font-bold text-sky-950 block">
                {toggles.showChronicConditions ? profile.conditions.join(', ') : 'Restricted'}
              </span>
              <span className="text-[10px] text-sky-700">Inhaler Carried</span>
            </div>
          </div>

          {/* Active Life-Saving Medications */}
          <div className="space-y-2 text-xs">
            <span className="font-bold text-navy text-[11px] uppercase tracking-wider block">
              Active Life-Saving Medications (Emergency Disclosed)
            </span>
            {toggles.showCurrentMedications ? (
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex flex-wrap gap-2">
                {mockPatientMedications.filter((m) => m.status === 'active').map((med) => (
                  <span key={med.id} className="px-2.5 py-1 bg-white rounded-lg border border-slate-200 font-semibold text-navy">
                    {med.name} ({med.strength})
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-textSecondary italic">Medication disclosure restricted by patient preference.</p>
            )}
          </div>

          {/* Emergency Contacts List */}
          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-textSecondary">
              Emergency Contacts (Next of Kin)
            </h4>

            {toggles.showEmergencyContacts &&
              profile.emergencyContacts.map((contact, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl border border-borderLight bg-slate-50 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-navy">{contact.name}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-800">
                        {contact.relationship}
                      </span>
                    </div>
                    <p className="text-textSecondary mt-0.5 font-mono">{contact.phone}</p>
                  </div>

                  <a
                    href={`tel:${contact.phone}`}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call</span>
                  </a>
                </div>
              ))}
          </div>

          {/* Special Paramedic Instructions */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-textSecondary">
            <strong className="text-navy font-semibold">Special Paramedic Instructions: </strong>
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
                onChange={() => {}} // Handled by parent div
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
