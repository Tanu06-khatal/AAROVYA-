import React, { useState } from 'react';
import { useNavigate, Navigate, useLocation } from 'react-router-dom';
import { AuthLayout } from '../../components/auth';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Stepper, StepItem } from '../../components/common/Stepper';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import {
  ShieldCheck,
  User as UserIcon,
  HeartPulse,
  Phone,
  Calendar,
  ArrowRight,
  ArrowLeft,
  Lock,
  Key,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  FileText,
  IdCard,
} from 'lucide-react';

export const ProfileSetupPage: React.FC = () => {
  const { user, isAuthenticated, role, completeProfile } = useAuth();
  const { showToast } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();

  const isEditMode = location.pathname.includes('/edit') || user?.isProfileComplete;

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // Stepper state for progressive onboarding
  const [currentStep, setCurrentStep] = useState(0);

  // Step 1: Personal Demographics
  const [fullName, setFullName] = useState(user.name || '');
  const [dateOfBirth, setDateOfBirth] = useState(user.dateOfBirth || '1998-05-14');
  const [gender, setGender] = useState(user.gender || 'Female');
  const [mobileNumber, setMobileNumber] = useState(user.phone || '');
  const [emailAddress, setEmailAddress] = useState(user.email || '');
  const [address, setAddress] = useState(user.address || 'Flat 402, Royal Palms, Shivaji Nagar');
  const [city, setCity] = useState(user.city || 'Pune, Maharashtra');

  // Step 2: Identity & Health History (Patient)
  const [identityType, setIdentityType] = useState<string>(user.identityType || 'ABHA');
  const [identityNumber, setIdentityNumber] = useState(user.identityNumber || '91-8429-0192-4820');
  const [bloodGroup, setBloodGroup] = useState(user.bloodGroup || 'B+');
  const [allergies, setAllergies] = useState(user.allergies || 'Penicillin, Dust pollen');
  const [conditions, setConditions] = useState(user.conditions || 'Mild Asthma');

  // Doctor/Lab Specific Fields
  const [qualifications, setQualifications] = useState(user.qualifications || 'MBBS, MD');
  const [specialization, setSpecialization] = useState(user.specialty || 'General Practitioner');
  const [facilityName, setFacilityName] = useState(user.facilityName || 'City Healthcare Center');
  const [licenseNumber, setLicenseNumber] = useState(user.licenseNumber || 'MCI-MED-10293');

  // Step 3: Emergency Contacts, Recovery & MFA Options
  const [emergencyContactName, setEmergencyContactName] = useState(user.emergencyContactName || 'Robert Jenkins');
  const [emergencyRelation, setEmergencyRelation] = useState(user.emergencyRelation || 'Father');
  const [emergencyContact, setEmergencyContact] = useState(user.emergencyContact || '+91 98221 12345');
  const [recoveryEmail, setRecoveryEmail] = useState(user.recoveryEmail || 'recovery.patient1@gmail.com');
  const [recoveryPhone, setRecoveryPhone] = useState(user.recoveryPhone || '+91 98221 12345');
  const [mfaEnabled, setMfaEnabled] = useState(user.mfaEnabled ?? true);
  const [mfaMethod, setMfaMethod] = useState<'sms' | 'authenticator' | 'biometric'>(
    user.mfaMethod === 'none' ? 'sms' : (user.mfaMethod || 'authenticator')
  );

  const [isLoading, setIsLoading] = useState(false);

  const steps: StepItem[] = [
    { id: 'demographics', title: 'Personal Info', description: 'Basic Demographics' },
    { id: 'identity-health', title: 'Identity & Health', description: 'ABHA & Clinical Info' },
    { id: 'emergency-mfa', title: 'Security & SOS', description: 'Emergency & 2FA' },
    { id: 'review', title: 'Confirmation', description: 'Consent & Finalize' },
  ];

  const handleNextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const updatedPayload = {
      name: fullName.trim() || user.name,
      dateOfBirth,
      gender,
      phone: mobileNumber.trim() || user.phone,
      email: emailAddress.trim() || user.email,
      address,
      city,
      identityType: identityType as any,
      identityNumber,
      bloodGroup,
      allergies,
      conditions,
      emergencyContactName,
      emergencyRelation,
      emergencyContact,
      recoveryEmail,
      recoveryPhone,
      mfaEnabled,
      mfaMethod,
      onboardingStep: 4,
      isProfileComplete: true,
      ...(role === 'doctor' && {
        qualifications,
        specialty: specialization,
        facilityName,
        licenseNumber,
      }),
      ...(role === 'laboratory' && {
        facilityName,
        licenseNumber,
      }),
    };

    setTimeout(async () => {
      await completeProfile(updatedPayload);
      setIsLoading(false);
      showToast(isEditMode ? 'Profile updated successfully!' : 'Onboarding completed successfully!', 'success');

      if (role === 'doctor') navigate('/doctor/dashboard');
      else if (role === 'laboratory') navigate('/laboratory/dashboard');
      else if (role === 'admin') navigate('/admin/dashboard');
      else navigate('/patient/dashboard');
    }, 600);
  };

  return (
    <AuthLayout
      role={role}
      formMaxWidth="xl"
      title={isEditMode ? 'Patient Profile Settings' : 'Progressive Patient Onboarding'}
      subtitle="Complete your sovereign healthcare locker profile with verified identity and multi-factor security."
      brandingTitle="Sovereign Digital Health Locker & Care Grid"
      brandingSubtitle="ABDM & HIPAA Level 5 Compliant Patient Portal"
    >
      <div className="space-y-6">
        {/* Stepper indicator */}
        <div className="bg-slate-50/80 p-4 rounded-2xl border border-borderLight mb-2">
          <Stepper
            steps={steps}
            currentStepIndex={currentStep}
            onStepClick={(idx) => setCurrentStep(idx)}
          />
        </div>

        <form onSubmit={currentStep === steps.length - 1 ? handleSaveProfile : (e) => { e.preventDefault(); handleNextStep(); }}>
          {/* STEP 0: Personal Demographics */}
          {currentStep === 0 && (
            <div className="space-y-4 animate-in fade-in-0 duration-200">
              <div className="border-b border-borderLight pb-2">
                <h3 className="text-sm font-extrabold text-navy uppercase tracking-wider flex items-center gap-2">
                  <UserIcon className="w-4 h-4 text-primary" />
                  Personal Demographics & Contact
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  isRequired
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Patient1"
                />

                <Select
                  label="Gender"
                  isRequired
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  options={[
                    { value: 'Female', label: 'Female' },
                    { value: 'Male', label: 'Male' },
                    { value: 'Other', label: 'Other / Non-binary' },
                  ]}
                />

                <Input
                  label="Date of Birth"
                  type="date"
                  isRequired
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                />

                <Input
                  label="Phone Number"
                  isRequired
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder="+91 98230 45678"
                />

                <div className="sm:col-span-2">
                  <Input
                    label="Email Address"
                    type="email"
                    isRequired
                    value={emailAddress}
                    onChange={(e) => setEmailAddress(e.target.value)}
                    placeholder="patient1@aarovya.health"
                  />
                </div>

                <div className="sm:col-span-2">
                  <Input
                    label="Residential Address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street, Building, Apartment"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 1: Identity Information & Structured Health History */}
          {currentStep === 1 && (
            <div className="space-y-4 animate-in fade-in-0 duration-200">
              <div className="border-b border-borderLight pb-2">
                <h3 className="text-sm font-extrabold text-navy uppercase tracking-wider flex items-center gap-2">
                  <IdCard className="w-4 h-4 text-primary" />
                  National Health ID & Structured Vitals
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Identity Type"
                  value={identityType}
                  onChange={(e) => setIdentityType(e.target.value)}
                  options={[
                    { value: 'ABHA', label: 'ABHA (Ayushman Bharat Health Account)' },
                    { value: 'Aadhaar', label: 'Aadhaar (UIDAI)' },
                    { value: 'Passport', label: 'Passport' },
                    { value: 'VoterID', label: 'Voter ID' },
                  ]}
                />

                <Input
                  label="Identity / ABHA ID Number"
                  value={identityNumber}
                  onChange={(e) => setIdentityNumber(e.target.value)}
                  placeholder="91-8429-0192-4820"
                  helperText="Encrypted and stored with zero-knowledge AES-256 standard"
                />

                <Select
                  label="Blood Group"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  options={[
                    { value: 'A+', label: 'A+' },
                    { value: 'A-', label: 'A-' },
                    { value: 'B+', label: 'B+' },
                    { value: 'B-', label: 'B-' },
                    { value: 'AB+', label: 'AB+' },
                    { value: 'AB-', label: 'AB-' },
                    { value: 'O+', label: 'O+' },
                    { value: 'O-', label: 'O-' },
                  ]}
                />

                <Input
                  label="Chronic Conditions"
                  value={conditions}
                  onChange={(e) => setConditions(e.target.value)}
                  placeholder="e.g. Mild Asthma, Hypertension, None"
                />

                <div className="sm:col-span-2">
                  <Input
                    label="Allergies & Sensitivities"
                    value={allergies}
                    onChange={(e) => setAllergies(e.target.value)}
                    placeholder="e.g. Penicillin, Dust pollen, Peanuts"
                    helperText="Displayed prominently on your Emergency SOS card for first responders"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Emergency Contacts, Recovery & Multi-Factor Options */}
          {currentStep === 2 && (
            <div className="space-y-4 animate-in fade-in-0 duration-200">
              <div className="border-b border-borderLight pb-2">
                <h3 className="text-sm font-extrabold text-navy uppercase tracking-wider flex items-center gap-2">
                  <Lock className="w-4 h-4 text-primary" />
                  Emergency Contacts, Recovery & MFA
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Emergency Contact Name"
                  isRequired
                  value={emergencyContactName}
                  onChange={(e) => setEmergencyContactName(e.target.value)}
                  placeholder="e.g. Robert Jenkins"
                />

                <Input
                  label="Relationship to Patient"
                  isRequired
                  value={emergencyRelation}
                  onChange={(e) => setEmergencyRelation(e.target.value)}
                  placeholder="e.g. Father, Spouse, Sibling"
                />

                <Input
                  label="Emergency Phone (SOS)"
                  isRequired
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                  placeholder="+91 98221 12345"
                />

                <Input
                  label="Account Recovery Email"
                  type="email"
                  value={recoveryEmail}
                  onChange={(e) => setRecoveryEmail(e.target.value)}
                  placeholder="recovery@example.com"
                />
              </div>

              {/* MFA Options */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 mt-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-navy flex items-center gap-1.5">
                      <Smartphone className="w-4 h-4 text-primary" />
                      Two-Factor Authentication (2FA)
                    </span>
                    <p className="text-[11px] text-textSecondary">
                      Require a secondary security challenge when accessing sovereign records
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={mfaEnabled}
                    onChange={(e) => setMfaEnabled(e.target.checked)}
                    className="w-4 h-4 text-primary rounded focus:ring-primary"
                  />
                </div>

                {mfaEnabled && (
                  <div className="pt-2 border-t border-slate-200">
                    <label className="text-[11px] font-bold text-textSecondary block mb-1">
                      Preferred Verification Method
                    </label>
                    <div className="flex gap-4 text-xs">
                      {[
                        { id: 'authenticator', label: 'Authenticator App (TOTP)' },
                        { id: 'sms', label: 'SMS One-Time Code' },
                        { id: 'biometric', label: 'Biometric / Passkey' },
                      ].map((m) => (
                        <label key={m.id} className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="radio"
                            name="mfaMethod"
                            checked={mfaMethod === m.id}
                            onChange={() => setMfaMethod(m.id as any)}
                            className="text-primary focus:ring-primary"
                          />
                          <span className="text-navy font-semibold">{m.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: Review & Sovereign Consent Confirmation */}
          {currentStep === 3 && (
            <div className="space-y-4 animate-in fade-in-0 duration-200">
              <div className="border-b border-borderLight pb-2">
                <h3 className="text-sm font-extrabold text-navy uppercase tracking-wider flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Review & Sovereign Consent Confirmation
                </h3>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200 text-xs space-y-2">
                <div className="flex items-center justify-between border-b border-emerald-200/60 pb-2">
                  <span className="text-textSecondary">Patient Identity:</span>
                  <strong className="text-navy">{fullName} ({gender}, DOB: {dateOfBirth})</strong>
                </div>
                <div className="flex items-center justify-between border-b border-emerald-200/60 pb-2">
                  <span className="text-textSecondary">National ID:</span>
                  <strong className="text-navy">{identityType} - {identityNumber}</strong>
                </div>
                <div className="flex items-center justify-between border-b border-emerald-200/60 pb-2">
                  <span className="text-textSecondary">Primary Emergency Contact:</span>
                  <strong className="text-navy">{emergencyContactName} ({emergencyRelation}) · {emergencyContact}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-textSecondary">Security Level:</span>
                  <span className="font-bold text-emerald-800">
                    MFA Enabled ({mfaMethod.toUpperCase()}) · Zero-Knowledge Sovereign Locker
                  </span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-textSecondary flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                <span>
                  By proceeding, you certify that this identity information is true and accurate. Your clinical records remain entirely your sovereign property under ABDM guidelines.
                </span>
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-6 border-t border-borderLight mt-6">
            {currentStep > 0 ? (
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handlePrevStep}
                leftIcon={<ArrowLeft className="w-4 h-4" />}
              >
                Back
              </Button>
            ) : <div />}

            {currentStep < steps.length - 1 ? (
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={handleNextStep}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Continue to Step {currentStep + 2}
              </Button>
            ) : (
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isLoading}
                leftIcon={<ShieldCheck className="w-4 h-4" />}
              >
                {isEditMode ? 'Save & Update Profile' : 'Complete Setup & Open Locker'}
              </Button>
            )}
          </div>
        </form>
      </div>
    </AuthLayout>
  );
};
