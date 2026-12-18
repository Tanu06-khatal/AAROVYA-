import React, { useState, useRef } from 'react';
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
  Lock,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  IdCard,
} from 'lucide-react';
import {
  validateFullName,
  validateEmail,
  validatePhone,
  validatePastDate,
  validateRequiredText,
  focusFirstInvalidField,
} from '../../utils/validation';
import { getDashboardPathForRole } from '../../services/apiClient';

export const ProfileSetupPage: React.FC = () => {
  const { user, isAuthenticated, role, completeProfile } = useAuth();
  const { showToast } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();
  const formRef = useRef<HTMLFormElement>(null);

  const isEditMode = location.pathname.includes('/edit') || location.pathname.includes('/profile');

  if (!isAuthenticated || !user || !role) {
    return <Navigate to="/auth" replace />;
  }

  const [currentStep, setCurrentStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Step 1: Personal Demographics
  const [fullName, setFullName] = useState(user.name || '');
  const [dateOfBirth, setDateOfBirth] = useState(user.dateOfBirth || '');
  const [gender, setGender] = useState(user.gender || '');
  const [mobileNumber, setMobileNumber] = useState(user.phone || '');
  const [emailAddress, setEmailAddress] = useState(user.email || '');
  const [address, setAddress] = useState(user.address || '');
  const [city, setCity] = useState(user.city || '');

  // Step 2: Role-specific / Health Details
  const [bloodGroup, setBloodGroup] = useState(user.bloodGroup || '');
  const [allergies, setAllergies] = useState(user.allergies || '');
  const [conditions, setConditions] = useState(user.conditions || '');
  const [qualifications, setQualifications] = useState(user.qualifications || '');
  const [specialization, setSpecialization] = useState(user.specialty || '');
  const [facilityName, setFacilityName] = useState(user.facilityName || '');
  const [licenseNumber, setLicenseNumber] = useState(user.licenseNumber || '');

  // Step 3: Emergency Contact
  const [emergencyContactName, setEmergencyContactName] = useState(user.emergencyContactName || '');
  const [emergencyRelation, setEmergencyRelation] = useState(user.emergencyRelation || '');
  const [emergencyContact, setEmergencyContact] = useState(user.emergencyContact || '');
  const [recoveryEmail, setRecoveryEmail] = useState(user.recoveryEmail || '');

  const [isLoading, setIsLoading] = useState(false);

  const steps: StepItem[] = [
    { id: 'demographics', title: 'Personal Info', description: 'Basic details' },
    {
      id: 'role-details',
      title: role === 'patient' ? 'Health Profile' : 'Credentials',
      description: role === 'patient' ? 'Medical background' : 'Registration details',
    },
    { id: 'emergency', title: 'Emergency Contact', description: 'SOS & recovery' },
    { id: 'review', title: 'Review', description: 'Confirm details' },
  ];

  const validateStep = (stepIndex: number): boolean => {
    const nextErrors: Record<string, string> = {};

    if (stepIndex === 0) {
      const nameRes = validateFullName(fullName, true);
      if (!nameRes.valid && nameRes.error) nextErrors.fullName = nameRes.error;

      if (role === 'patient') {
        if (!gender) nextErrors.gender = 'Please select your gender.';
        const dobRes = validatePastDate(dateOfBirth, 'Date of birth', true);
        if (!dobRes.valid && dobRes.error) nextErrors.dateOfBirth = dobRes.error;
      } else if (dateOfBirth) {
        const dobRes = validatePastDate(dateOfBirth, 'Date of birth', false);
        if (!dobRes.valid && dobRes.error) nextErrors.dateOfBirth = dobRes.error;
      }

      const phoneRes = validatePhone(mobileNumber, true);
      if (!phoneRes.valid && phoneRes.error) nextErrors.mobileNumber = phoneRes.error;

      const emailRes = validateEmail(emailAddress, true);
      if (!emailRes.valid && emailRes.error) nextErrors.emailAddress = emailRes.error;
    }

    if (stepIndex === 1) {
      if (role === 'doctor') {
        const regRes = validateRequiredText(licenseNumber, 'Medical registration number', 3, 60);
        if (!regRes.valid && regRes.error) nextErrors.licenseNumber = regRes.error;

        const specRes = validateRequiredText(specialization, 'Specialization', 2, 100);
        if (!specRes.valid && specRes.error) nextErrors.specialization = specRes.error;
      } else if (role === 'laboratory') {
        const facRes = validateRequiredText(facilityName, 'Laboratory name', 2, 120);
        if (!facRes.valid && facRes.error) nextErrors.facilityName = facRes.error;

        const regRes = validateRequiredText(licenseNumber, 'Laboratory registration number', 3, 60);
        if (!regRes.valid && regRes.error) nextErrors.licenseNumber = regRes.error;
      }
    }

    if (stepIndex === 2) {
      if (role === 'patient') {
        const ecNameRes = validateFullName(emergencyContactName, true);
        if (!ecNameRes.valid && ecNameRes.error) nextErrors.emergencyContactName = ecNameRes.error;

        const ecRelRes = validateRequiredText(emergencyRelation, 'Relationship', 2, 40);
        if (!ecRelRes.valid && ecRelRes.error) nextErrors.emergencyRelation = ecRelRes.error;

        const ecPhoneRes = validatePhone(emergencyContact, true);
        if (!ecPhoneRes.valid && ecPhoneRes.error) nextErrors.emergencyContact = ecPhoneRes.error;
      }
      if (recoveryEmail.trim()) {
        const recEmailRes = validateEmail(recoveryEmail, false);
        if (!recEmailRes.valid && recEmailRes.error) nextErrors.recoveryEmail = recEmailRes.error;
      }
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      focusFirstInvalidField(formRef.current);
      return false;
    }
    return true;
  };

  const handleNextStep = () => {
    if (validateStep(currentStep) && currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 0) {
      setErrors({});
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    if (!validateStep(0) || !validateStep(1) || !validateStep(2)) {
      return;
    }

    setIsLoading(true);
    try {
      await completeProfile({
        name: fullName.trim(),
        dateOfBirth: dateOfBirth || undefined,
        gender: gender || undefined,
        phone: mobileNumber.trim(),
        email: emailAddress.trim().toLowerCase(),
        address: address.trim(),
        city: city.trim(),
        bloodGroup: bloodGroup || undefined,
        allergies: allergies.trim(),
        conditions: conditions.trim(),
        emergencyContactName: emergencyContactName.trim(),
        emergencyRelation: emergencyRelation.trim(),
        emergencyContact: emergencyContact.trim(),
        recoveryEmail: recoveryEmail.trim(),
        onboardingStep: 4,
        isProfileComplete: true,
        ...(role === 'doctor' && {
          qualifications: qualifications.trim(),
          specialty: specialization.trim(),
          facilityName: facilityName.trim(),
          licenseNumber: licenseNumber.trim(),
        }),
        ...(role === 'laboratory' && {
          facilityName: facilityName.trim(),
          licenseNumber: licenseNumber.trim(),
        }),
      });
      setIsLoading(false);
      showToast(isEditMode ? 'Profile updated successfully.' : 'Profile setup complete.', 'success');
      navigate(getDashboardPathForRole(role), { replace: true });
    } catch {
      setIsLoading(false);
      showToast('Unable to save profile details. Please try again.', 'error');
    }
  };

  const maxDob = new Date().toISOString().split('T')[0];

  const isEmbeddedInDashboard =
    location.pathname.startsWith('/patient/') ||
    location.pathname.startsWith('/doctor/') ||
    location.pathname.startsWith('/laboratory/');

  const formContent = (
      <div className="space-y-6">
        <div className="bg-slate-50 p-4 rounded-xl border border-borderLight">
          <Stepper
            steps={steps}
            currentStepIndex={currentStep}
            onStepClick={(idx) => {
              if (idx < currentStep || validateStep(currentStep)) {
                setCurrentStep(idx);
              }
            }}
          />
        </div>

        <form
          ref={formRef}
          noValidate
          onSubmit={
            currentStep === steps.length - 1
              ? handleSaveProfile
              : (e) => {
                  e.preventDefault();
                  handleNextStep();
                }
          }
        >
          {currentStep === 0 && (
            <div className="space-y-4">
              <div className="border-b border-borderLight pb-2">
                <h2 className="type-subsection-heading flex items-center gap-2">
                  <UserIcon className="w-4 h-4 text-primary" aria-hidden="true" />
                  <span>Personal &amp; Contact Information</span>
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  isRequired
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  error={errors.fullName}
                  placeholder="Enter your full name"
                />

                <Select
                  label="Gender"
                  isRequired={role === 'patient'}
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  error={errors.gender}
                  placeholder="Select gender"
                  options={[
                    { value: 'Female', label: 'Female' },
                    { value: 'Male', label: 'Male' },
                    { value: 'Other', label: 'Other' },
                  ]}
                />

                <Input
                  label="Date of Birth"
                  type="date"
                  max={maxDob}
                  isRequired={role === 'patient'}
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  error={errors.dateOfBirth}
                />

                <Input
                  label="Mobile Number"
                  type="tel"
                  isRequired
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  error={errors.mobileNumber}
                  placeholder="Enter mobile number"
                />

                <div className="sm:col-span-2">
                  <Input
                    label="Email Address"
                    type="email"
                    isRequired
                    value={emailAddress}
                    onChange={(e) => setEmailAddress(e.target.value)}
                    error={errors.emailAddress}
                    placeholder="Enter your email address"
                  />
                </div>

                <Input
                  label="Address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter street address"
                />

                <Input
                  label="City / State"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Enter city and state"
                />
              </div>
            </div>
          )}

          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="border-b border-borderLight pb-2">
                <h2 className="type-subsection-heading flex items-center gap-2">
                  <IdCard className="w-4 h-4 text-primary" aria-hidden="true" />
                  <span>{role === 'patient' ? 'Medical Summary' : 'Professional Registration Details'}</span>
                </h2>
              </div>

              {role === 'patient' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Select
                    label="Blood Group"
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    placeholder="Select blood group"
                    options={['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => ({
                      value: bg,
                      label: bg,
                    }))}
                  />

                  <Input
                    label="Existing Conditions"
                    value={conditions}
                    onChange={(e) => setConditions(e.target.value)}
                    placeholder="e.g. Asthma, Diabetes, None"
                  />

                  <div className="sm:col-span-2">
                    <Input
                      label="Known Allergies"
                      value={allergies}
                      onChange={(e) => setAllergies(e.target.value)}
                      placeholder="e.g. Penicillin, Peanuts, None"
                    />
                  </div>
                </div>
              ) : role === 'doctor' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Medical Registration Number"
                    isRequired
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    error={errors.licenseNumber}
                    placeholder="e.g. NMC-REG-10293"
                  />

                  <Input
                    label="Specialization"
                    isRequired
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    error={errors.specialization}
                    placeholder="e.g. General Medicine, Cardiology"
                  />

                  <Input
                    label="Qualifications"
                    value={qualifications}
                    onChange={(e) => setQualifications(e.target.value)}
                    placeholder="e.g. MBBS, MD"
                  />

                  <Input
                    label="Hospital / Clinic Affiliation"
                    value={facilityName}
                    onChange={(e) => setFacilityName(e.target.value)}
                    placeholder="Primary clinic or hospital"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Laboratory Name"
                    isRequired
                    value={facilityName}
                    onChange={(e) => setFacilityName(e.target.value)}
                    error={errors.facilityName}
                    placeholder="Diagnostic laboratory name"
                  />

                  <Input
                    label="Laboratory Registration Number"
                    isRequired
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    error={errors.licenseNumber}
                    placeholder="Accreditation / registration ID"
                  />
                </div>
              )}
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="border-b border-borderLight pb-2">
                <h2 className="type-subsection-heading flex items-center gap-2">
                  <Lock className="w-4 h-4 text-primary" aria-hidden="true" />
                  <span>Emergency &amp; Recovery Contact</span>
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Emergency Contact Name"
                    isRequired={role === 'patient'}
                    value={emergencyContactName}
                    onChange={(e) => setEmergencyContactName(e.target.value)}
                    error={errors.emergencyContactName}
                    placeholder="Enter contact person name"
                  />

                  <Input
                    label="Relationship"
                    isRequired={role === 'patient'}
                    value={emergencyRelation}
                    onChange={(e) => setEmergencyRelation(e.target.value)}
                    error={errors.emergencyRelation}
                    placeholder="e.g. Parent, Spouse, Sibling"
                  />

                  <Input
                    label="Emergency Phone Number"
                    type="tel"
                    isRequired={role === 'patient'}
                    value={emergencyContact}
                    onChange={(e) => setEmergencyContact(e.target.value)}
                    error={errors.emergencyContact}
                    placeholder="Enter emergency phone number"
                  />

                  <Input
                    label="Recovery Email"
                    type="email"
                    value={recoveryEmail}
                    onChange={(e) => setRecoveryEmail(e.target.value)}
                    error={errors.recoveryEmail}
                    placeholder="Enter recovery email address"
                  />
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="border-b border-borderLight pb-2">
                <h2 className="type-subsection-heading flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-success" aria-hidden="true" />
                  <span>Review Your Details</span>
                </h2>
              </div>

              <div className="p-4 rounded-xl bg-primary-50/60 border border-borderLight text-sm space-y-2.5">
                <div className="flex justify-between gap-4 border-b border-borderLight pb-2">
                  <span className="text-textSecondary">Name</span>
                  <strong className="text-textPrimary">{fullName}</strong>
                </div>
                <div className="flex justify-between gap-4 border-b border-borderLight pb-2">
                  <span className="text-textSecondary">Email</span>
                  <strong className="text-textPrimary">{emailAddress}</strong>
                </div>
                <div className="flex justify-between gap-4 border-b border-borderLight pb-2">
                  <span className="text-textSecondary">Mobile</span>
                  <strong className="text-textPrimary">{mobileNumber}</strong>
                </div>
                {role === 'patient' && (
                  <div className="flex justify-between gap-4">
                    <span className="text-textSecondary">Emergency Contact</span>
                    <strong className="text-textPrimary">
                      {emergencyContactName || '—'} {emergencyContact ? `(${emergencyContact})` : ''}
                    </strong>
                  </div>
                )}
                {role !== 'patient' && (
                  <div className="flex justify-between gap-4">
                    <span className="text-textSecondary">Registration No.</span>
                    <strong className="text-textPrimary">{licenseNumber || '—'}</strong>
                  </div>
                )}
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-textSecondary flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" aria-hidden="true" />
                <span>Please confirm that the entered profile details are accurate before saving.</span>
              </div>
            </div>
          )}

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
            ) : (
              <Button
                type="button"
                variant="ghost"
                size="md"
                onClick={() => navigate(getDashboardPathForRole(role))}
              >
                Cancel
              </Button>
            )}

            {currentStep < steps.length - 1 ? (
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={handleNextStep}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Continue
              </Button>
            ) : (
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isLoading}
                leftIcon={<ShieldCheck className="w-4 h-4" />}
              >
                {isEditMode ? 'Save Profile' : 'Complete Setup'}
              </Button>
            )}
          </div>
        </form>
      </div>
  );

  const roleDisplayName =
    role === 'laboratory' ? 'Laboratory Staff' : role.charAt(0).toUpperCase() + role.slice(1);

  if (isEmbeddedInDashboard) {
    return (
      <div className="space-y-6 w-full">
        <div className="pb-4 border-b border-borderLight flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="type-page-title">My Profile</h1>
            <p className="text-[15px] text-textSecondary mt-1">
              Review and update your personal, contact, and {roleDisplayName.toLowerCase()} details.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-50 border border-primary/30 text-primary text-sm font-bold w-fit">
            <UserIcon className="w-4 h-4" aria-hidden="true" />
            <span>{roleDisplayName} Account</span>
          </span>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left Main Multi-Step Form */}
          <div className="xl:col-span-8 aarovya-card p-6 sm:p-8 border-t-4 border-t-primary">
            {formContent}
          </div>

          {/* Right Live Profile Overview & Section Checklist */}
          <aside className="xl:col-span-4 space-y-5">
            <div className="aarovya-card p-6 border-t-4 border-t-primary space-y-4">
              <div className="flex items-center gap-3.5 pb-4 border-b border-borderLight">
                <div className="w-12 h-12 rounded-xl bg-primary text-white font-bold text-lg flex items-center justify-center flex-shrink-0">
                  {(fullName || roleDisplayName).charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-textPrimary truncate">
                    {fullName || 'Your Name'}
                  </h2>
                  <p className="text-[13px] text-textSecondary truncate">
                    {emailAddress || 'No email added'}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between p-3 rounded-xl bg-background border border-borderLight">
                  <span className="text-textSecondary font-medium">Portal Role</span>
                  <span className="font-bold text-primary">{roleDisplayName}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-background border border-borderLight">
                  <span className="text-textSecondary font-medium">Mobile</span>
                  <span className="font-semibold text-textPrimary">{mobileNumber || 'Not set'}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-background border border-borderLight">
                  <span className="text-textSecondary font-medium">City</span>
                  <span className="font-semibold text-textPrimary">{city || 'Not set'}</span>
                </div>
                {role === 'patient' ? (
                  <div className="flex items-center justify-between p-3 rounded-xl bg-background border border-borderLight">
                    <span className="text-textSecondary font-medium">Blood Group</span>
                    <span className="font-bold text-rose-700">{bloodGroup || 'Not set'}</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between p-3 rounded-xl bg-background border border-borderLight">
                    <span className="text-textSecondary font-medium">Registration ID</span>
                    <span className="font-semibold text-textPrimary">{licenseNumber || 'Not set'}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="aarovya-card p-5 space-y-3 border-t-4 border-t-sky-600">
              <h3 className="text-sm font-bold text-textPrimary flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-600" />
                <span>Profile Sections</span>
              </h3>
              <div className="space-y-2.5">
                {steps.map((st, idx) => {
                  const leftBorders = [
                    'border-l-emerald-600',
                    'border-l-sky-600',
                    'border-l-amber-500',
                    'border-l-violet-600',
                  ];
                  const activeBadges = [
                    'bg-emerald-50 border-emerald-300 text-emerald-900',
                    'bg-sky-50 border-sky-300 text-sky-900',
                    'bg-amber-50 border-amber-300 text-amber-900',
                    'bg-violet-50 border-violet-300 text-violet-900',
                  ];
                  const isCurrent = currentStep === idx;
                  return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setCurrentStep(idx)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl border-2 border-l-4 ${leftBorders[idx % 4]} text-sm flex items-center justify-between transition-all ${
                      isCurrent
                        ? `${activeBadges[idx % 4]} font-bold shadow-xs`
                        : 'bg-background/70 border-borderLight text-textPrimary hover:border-borderStrong font-semibold'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-white border border-borderLight text-xs font-bold flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span>{st.title}</span>
                    </span>
                    <span className="text-xs text-textSecondary">{st.description}</span>
                  </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <AuthLayout
      role={role}
      roleBadge={`${role === 'laboratory' ? 'Laboratory Staff' : role.charAt(0).toUpperCase() + role.slice(1)} Profile`}
      formMaxWidth="xl"
      title={isEditMode ? 'Account Profile Settings' : 'Complete Your Profile'}
      subtitle="Provide accurate contact and role details to configure your AAROVYA portal."
    >
      {formContent}
    </AuthLayout>
  );
};
