import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  FlaskConical,
  HeartPulse,
  IdCard,
  MapPin,
  Pencil,
  RotateCcw,
  ShieldCheck,
  Stethoscope,
  User as UserIcon,
} from 'lucide-react';
import { AuthLayout } from '../../components/auth';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { StepItem, Stepper } from '../../components/common/Stepper';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { ApiError, apiRequest, getDashboardPathForRole, IS_BACKEND_CONFIGURED } from '../../services/apiClient';
import { RegularUserRole } from '../../types';
import {
  focusFirstInvalidField,
  validatePastDate,
  validatePhone,
  validateRequiredText,
} from '../../utils/validation';
import './ProfileSetupPage.css';

interface RegistrationDetails {
  dateOfBirth?: string;
  medicalRegistrationNumber?: string;
  specialization?: string;
  registrationNumber?: string;
  laboratoryAddress?: string;
}

interface ProfileSetupLocationState {
  registrationDetails?: RegistrationDetails;
}

interface ProfileFormValues {
  dateOfBirth: string;
  gender: string;
  bloodGroup: string;
  address: string;
  emergencyContact: string;
  specialization: string;
  qualification: string;
  medicalRegistrationNumber: string;
  yearsOfExperience: string;
  clinicAddress: string;
  laboratoryName: string;
  registrationNumber: string;
  laboratoryAddress: string;
  contactPerson: string;
}

const PROFILE_ENDPOINTS: Record<RegularUserRole, string> = {
  patient: '/api/patient-profiles/me',
  doctor: '/api/doctor-profiles/me',
  laboratory: '/api/laboratory-profiles/me',
};

const profileValue = (profile: Record<string, unknown>, key: string, fallback = ''): string => {
  const value = profile[key];
  return value === undefined || value === null ? fallback : String(value);
};

const isProfileRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

interface AccountSummaryProps {
  name: string;
  email: string;
  phone: string;
}

const AccountSummary: React.FC<AccountSummaryProps> = ({ name, email, phone }) => (
  <div className="profile-setup-account-summary" aria-label="Account details">
    <div>
      <span>Name</span>
      <strong>{name || '—'}</strong>
    </div>
    <div>
      <span>Email address</span>
      <strong>{email || '—'}</strong>
    </div>
    <div>
      <span>Mobile number</span>
      <strong>{phone || '—'}</strong>
    </div>
  </div>
);

interface ReviewSectionProps {
  title: string;
  stepIndex: number;
  onEdit: (step: number) => void;
  children: React.ReactNode;
}

const ReviewSection: React.FC<ReviewSectionProps> = ({ title, stepIndex, onEdit, children }) => (
  <section className="profile-setup-review-section">
    <div className="profile-setup-review-heading">
      <h3>{title}</h3>
      <button
        type="button"
        onClick={() => onEdit(stepIndex)}
        className="profile-setup-edit-button"
        aria-label={`Edit ${title}`}
      >
        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
        Edit
      </button>
    </div>
    <div className="profile-setup-review-grid">{children}</div>
  </section>
);

const ReviewField: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="profile-setup-review-field">
    <span>{label}</span>
    <strong>{value.trim() || 'Not provided'}</strong>
  </div>
);

export const ProfileSetupPage: React.FC = () => {
  const { user, isAuthenticated, role, completeProfile, logout } = useAuth();
  const { showToast } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();
  const formRef = useRef<HTMLFormElement>(null);
  const formBodyRef = useRef<HTMLDivElement>(null);
  const locationState = location.state as ProfileSetupLocationState | null;
  const registrationDetails = useMemo(
    () => locationState?.registrationDetails ?? {},
    [locationState]
  );
  const isEmbeddedInDashboard =
    location.pathname.startsWith('/patient/') ||
    location.pathname.startsWith('/doctor/') ||
    location.pathname.startsWith('/laboratory/');
  const isEditMode = location.pathname === '/profile/edit' || isEmbeddedInDashboard;
  const activeRole: RegularUserRole =
    role === 'doctor' || role === 'laboratory' ? role : 'patient';

  const [values, setValues] = useState<ProfileFormValues>(() => ({
    dateOfBirth: registrationDetails.dateOfBirth || user?.dateOfBirth || '',
    gender: user?.gender || '',
    bloodGroup: user?.bloodGroup || '',
    address: user?.address || '',
    emergencyContact: user?.emergencyContact || '',
    specialization: registrationDetails.specialization || user?.specialty || '',
    qualification: user?.qualifications || '',
    medicalRegistrationNumber:
      registrationDetails.medicalRegistrationNumber || user?.licenseNumber || '',
    yearsOfExperience: user?.experience === undefined ? '' : String(user.experience),
    clinicAddress: '',
    laboratoryName: user?.facilityName || '',
    registrationNumber: registrationDetails.registrationNumber || user?.licenseNumber || '',
    laboratoryAddress: registrationDetails.laboratoryAddress || user?.address || '',
    contactPerson: user?.name || '',
  }));
  const [currentStep, setCurrentStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [profileLoading, setProfileLoading] = useState(IS_BACKEND_CONFIGURED);
  const [hasExistingProfile, setHasExistingProfile] = useState(false);
  const [profileLoadError, setProfileLoadError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const steps: StepItem[] = useMemo(() => {
    if (activeRole === 'patient') {
      return [
        { id: 'personal', title: 'Personal', description: 'Basic details' },
        { id: 'health', title: 'Health', description: 'Profile details' },
        { id: 'emergency', title: 'Emergency', description: 'Contact number' },
        { id: 'review', title: 'Review', description: 'Confirm details' },
      ];
    }
    if (activeRole === 'doctor') {
      return [
        { id: 'account', title: 'Account', description: 'Contact details' },
        { id: 'professional', title: 'Professional', description: 'Credentials' },
        { id: 'practice', title: 'Practice', description: 'Clinic address' },
        { id: 'review', title: 'Review', description: 'Confirm details' },
      ];
    }
    return [
      { id: 'laboratory', title: 'Laboratory', description: 'Contact details' },
      { id: 'registration', title: 'Registration', description: 'Registration ID' },
      { id: 'address', title: 'Address', description: 'Lab location' },
      { id: 'review', title: 'Review', description: 'Confirm details' },
    ];
  }, [activeRole]);

  const loadProfile = useCallback(async () => {
    if (!IS_BACKEND_CONFIGURED || !user || !role || role === 'admin') {
      setProfileLoading(false);
      return;
    }

    setProfileLoading(true);
    setProfileLoadError('');
    try {
      const profile = await apiRequest<unknown>(PROFILE_ENDPOINTS[role], {
        method: 'GET',
      });
      if (!isProfileRecord(profile)) {
        setHasExistingProfile(false);
        return;
      }

      setHasExistingProfile(true);
      setValues((current) => {
        if (role === 'patient') {
          return {
            ...current,
            dateOfBirth: profileValue(profile, 'dateOfBirth', current.dateOfBirth),
            gender: profileValue(profile, 'gender', current.gender),
            bloodGroup: profileValue(profile, 'bloodGroup', current.bloodGroup),
            address: profileValue(profile, 'address', current.address),
            emergencyContact: profileValue(
              profile,
              'emergencyContact',
              current.emergencyContact
            ),
          };
        }
        if (role === 'doctor') {
          return {
            ...current,
            specialization: profileValue(profile, 'specialization', current.specialization),
            qualification: profileValue(profile, 'qualification', current.qualification),
            medicalRegistrationNumber: profileValue(
              profile,
              'medicalRegistrationNumber',
              current.medicalRegistrationNumber
            ),
            yearsOfExperience: profileValue(
              profile,
              'yearsOfExperience',
              current.yearsOfExperience
            ),
            clinicAddress: profileValue(profile, 'clinicAddress', current.clinicAddress),
          };
        }
        return {
          ...current,
          laboratoryName: profileValue(profile, 'laboratoryName', current.laboratoryName),
          registrationNumber: profileValue(
            profile,
            'registrationNumber',
            current.registrationNumber
          ),
          laboratoryAddress: profileValue(
            profile,
            'laboratoryAddress',
            current.laboratoryAddress
          ),
          contactPerson: profileValue(profile, 'contactPerson', current.contactPerson),
        };
      });
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        setHasExistingProfile(false);
        return;
      }
      setProfileLoadError(
        error instanceof Error
          ? error.message
          : 'Unable to load your saved profile. Please try again.'
      );
    } finally {
      setProfileLoading(false);
    }
  }, [role, user]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    formBodyRef.current?.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [currentStep]);

  const setField = <K extends keyof ProfileFormValues>(field: K, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
    setSaveError('');
  };

  const validateStep = (stepIndex: number): boolean => {
    const nextErrors: Record<string, string> = {};

    if (activeRole === 'patient') {
      if (stepIndex === 0) {
        const dobResult = validatePastDate(values.dateOfBirth, 'Date of birth', true);
        if (!dobResult.valid && dobResult.error) nextErrors.dateOfBirth = dobResult.error;
        if (!values.gender) nextErrors.gender = 'Please select your gender.';
      }
      if (stepIndex === 1) {
        if (!values.bloodGroup) nextErrors.bloodGroup = 'Please select your blood group.';
        const addressResult = validateRequiredText(values.address, 'Home address', 3, 500);
        if (!addressResult.valid && addressResult.error) nextErrors.address = addressResult.error;
      }
      if (stepIndex === 2) {
        const phoneResult = validatePhone(values.emergencyContact, true);
        if (!phoneResult.valid && phoneResult.error) {
          nextErrors.emergencyContact = phoneResult.error;
        }
      }
    } else if (activeRole === 'doctor') {
      if (stepIndex === 1) {
        const specialtyResult = validateRequiredText(values.specialization, 'Specialization', 2, 100);
        const qualificationResult = validateRequiredText(values.qualification, 'Qualification', 2, 150);
        const registrationResult = validateRequiredText(
          values.medicalRegistrationNumber,
          'Medical registration number',
          3,
          100
        );
        if (!specialtyResult.valid && specialtyResult.error) {
          nextErrors.specialization = specialtyResult.error;
        }
        if (!qualificationResult.valid && qualificationResult.error) {
          nextErrors.qualification = qualificationResult.error;
        }
        if (!registrationResult.valid && registrationResult.error) {
          nextErrors.medicalRegistrationNumber = registrationResult.error;
        }
        const experience = Number(values.yearsOfExperience);
        if (
          values.yearsOfExperience.trim() === '' ||
          !Number.isInteger(experience) ||
          experience < 0
        ) {
          nextErrors.yearsOfExperience = 'Enter a whole number of years (0 or more).';
        }
      }
      if (stepIndex === 2) {
        const addressResult = validateRequiredText(values.clinicAddress, 'Clinic address', 3, 500);
        if (!addressResult.valid && addressResult.error) {
          nextErrors.clinicAddress = addressResult.error;
        }
      }
    } else {
      if (stepIndex === 0) {
        const nameResult = validateRequiredText(values.laboratoryName, 'Laboratory name', 2, 150);
        const contactResult = validateRequiredText(values.contactPerson, 'Contact person', 2, 100);
        if (!nameResult.valid && nameResult.error) nextErrors.laboratoryName = nameResult.error;
        if (!contactResult.valid && contactResult.error) nextErrors.contactPerson = contactResult.error;
      }
      if (stepIndex === 1) {
        const registrationResult = validateRequiredText(
          values.registrationNumber,
          'Laboratory registration number',
          3,
          100
        );
        if (!registrationResult.valid && registrationResult.error) {
          nextErrors.registrationNumber = registrationResult.error;
        }
      }
      if (stepIndex === 2) {
        const addressResult = validateRequiredText(
          values.laboratoryAddress,
          'Laboratory address',
          3,
          255
        );
        if (!addressResult.valid && addressResult.error) {
          nextErrors.laboratoryAddress = addressResult.error;
        }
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
      setCurrentStep((previous) => previous + 1);
    }
  };

  const handleEditStep = (step: number) => {
    setErrors({});
    setCurrentStep(step);
  };

  const handleSaveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSaving || profileLoading || profileLoadError) return;

    for (let index = 0; index < steps.length - 1; index += 1) {
      if (!validateStep(index)) {
        setCurrentStep(index);
        return;
      }
    }

    setIsSaving(true);
    setSaveError('');
    try {
      const payload =
        activeRole === 'patient'
          ? {
              dateOfBirth: values.dateOfBirth,
              gender: values.gender,
              bloodGroup: values.bloodGroup,
              address: values.address.trim(),
              emergencyContact: values.emergencyContact.trim(),
            }
          : activeRole === 'doctor'
          ? {
              specialization: values.specialization.trim(),
              qualification: values.qualification.trim(),
              medicalRegistrationNumber: values.medicalRegistrationNumber.trim(),
              yearsOfExperience: Number(values.yearsOfExperience),
              clinicAddress: values.clinicAddress.trim(),
            }
          : {
              laboratoryName: values.laboratoryName.trim(),
              registrationNumber: values.registrationNumber.trim(),
              laboratoryAddress: values.laboratoryAddress.trim(),
              contactPerson: values.contactPerson.trim(),
            };

      const saved = await completeProfile(payload, hasExistingProfile);
      if (!saved) throw new Error('Your profile could not be saved. Please sign in again.');
      setHasExistingProfile(true);
      showToast(
        IS_BACKEND_CONFIGURED
          ? isEditMode
            ? 'Profile updated successfully.'
            : 'Profile setup complete.'
          : 'Demo complete. Profile details were not saved.',
        IS_BACKEND_CONFIGURED ? 'success' : 'info'
      );
      if (isEmbeddedInDashboard) return;
      navigate(getDashboardPathForRole(activeRole), { replace: true });
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : 'Unable to save profile details. Please try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (isEditMode) {
      navigate(getDashboardPathForRole(activeRole));
      return;
    }
    logout();
    navigate('/auth', { replace: true });
  };

  const maxDob = new Date().toISOString().split('T')[0];
  const roleDisplayName =
    activeRole === 'laboratory' ? 'Laboratory Staff' : activeRole.charAt(0).toUpperCase() + activeRole.slice(1);
  const accountSummary = (
    <AccountSummary
      name={user?.name || ''}
      email={user?.email || ''}
      phone={user?.phone || ''}
    />
  );
  const bloodGroupOptions = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => ({
    value: group,
    label: group,
  }));
  const editStepButton = (step: number) => handleEditStep(step);

  const reviewContent =
    activeRole === 'patient' ? (
      <>
        <ReviewSection title="Personal details" stepIndex={0} onEdit={editStepButton}>
          <ReviewField label="Name" value={user?.name || ''} />
          <ReviewField label="Email" value={user?.email || ''} />
          <ReviewField label="Mobile" value={user?.phone || ''} />
          <ReviewField label="Date of birth" value={values.dateOfBirth} />
          <ReviewField label="Gender" value={values.gender} />
        </ReviewSection>
        <ReviewSection title="Health profile" stepIndex={1} onEdit={editStepButton}>
          <ReviewField label="Blood group" value={values.bloodGroup} />
          <ReviewField label="Home address" value={values.address} />
        </ReviewSection>
        <ReviewSection title="Emergency contact" stepIndex={2} onEdit={editStepButton}>
          <ReviewField label="Emergency phone" value={values.emergencyContact} />
        </ReviewSection>
      </>
    ) : activeRole === 'doctor' ? (
      <>
        <ReviewSection title="Account details" stepIndex={0} onEdit={editStepButton}>
          <ReviewField label="Name" value={user?.name || ''} />
          <ReviewField label="Email" value={user?.email || ''} />
          <ReviewField label="Mobile" value={user?.phone || ''} />
        </ReviewSection>
        <ReviewSection title="Professional details" stepIndex={1} onEdit={editStepButton}>
          <ReviewField label="Specialization" value={values.specialization} />
          <ReviewField label="Qualification" value={values.qualification} />
          <ReviewField label="Medical registration number" value={values.medicalRegistrationNumber} />
          <ReviewField label="Years of experience" value={values.yearsOfExperience} />
        </ReviewSection>
        <ReviewSection title="Practice details" stepIndex={2} onEdit={editStepButton}>
          <ReviewField label="Clinic address" value={values.clinicAddress} />
        </ReviewSection>
      </>
    ) : (
      <>
        <ReviewSection title="Laboratory details" stepIndex={0} onEdit={editStepButton}>
          <ReviewField label="Laboratory name" value={values.laboratoryName} />
          <ReviewField label="Contact person" value={values.contactPerson} />
          <ReviewField label="Account email" value={user?.email || ''} />
          <ReviewField label="Account mobile" value={user?.phone || ''} />
        </ReviewSection>
        <ReviewSection title="Registration details" stepIndex={1} onEdit={editStepButton}>
          <ReviewField label="Registration number" value={values.registrationNumber} />
        </ReviewSection>
        <ReviewSection title="Laboratory address" stepIndex={2} onEdit={editStepButton}>
          <ReviewField label="Address" value={values.laboratoryAddress} />
        </ReviewSection>
      </>
    );

  const stepContent = (
    <>
      {currentStep === 0 && activeRole === 'patient' && (
        <section className="profile-setup-step-content">
          <div className="profile-setup-section-heading">
            <UserIcon aria-hidden="true" />
            <div>
              <h2>Personal information</h2>
              <p>Your account details are protected and can be changed from account settings.</p>
            </div>
          </div>
          {accountSummary}
          <div className="profile-setup-fields-grid">
            <Input
              label="Date of birth"
              type="date"
              max={maxDob}
              isRequired
              value={values.dateOfBirth}
              onChange={(event) => setField('dateOfBirth', event.target.value)}
              error={errors.dateOfBirth}
            />
            <Select
              label="Gender"
              isRequired
              value={values.gender}
              onChange={(event) => setField('gender', event.target.value)}
              error={errors.gender}
              placeholder="Select gender"
              options={[
                { value: 'Female', label: 'Female' },
                { value: 'Male', label: 'Male' },
                { value: 'Other', label: 'Other' },
              ]}
            />
          </div>
        </section>
      )}

      {currentStep === 1 && activeRole === 'patient' && (
        <section className="profile-setup-step-content">
          <div className="profile-setup-section-heading">
            <HeartPulse aria-hidden="true" />
            <div>
              <h2>Health profile</h2>
              <p>These details are saved to your patient profile for care coordination.</p>
            </div>
          </div>
          <div className="profile-setup-fields-grid">
            <Select
              label="Blood group"
              isRequired
              value={values.bloodGroup}
              onChange={(event) => setField('bloodGroup', event.target.value)}
              error={errors.bloodGroup}
              placeholder="Select blood group"
              options={bloodGroupOptions}
            />
            <Input
              label="Home address"
              isRequired
              value={values.address}
              onChange={(event) => setField('address', event.target.value)}
              error={errors.address}
              placeholder="Street address and locality"
              autoComplete="street-address"
            />
          </div>
        </section>
      )}

      {currentStep === 2 && activeRole === 'patient' && (
        <section className="profile-setup-step-content">
          <div className="profile-setup-section-heading">
            <HeartPulse aria-hidden="true" />
            <div>
              <h2>Emergency contact</h2>
              <p>Add a phone number that can be used if care teams need to reach someone for you.</p>
            </div>
          </div>
          <div className="profile-setup-fields-grid profile-setup-fields-grid-single">
            <Input
              label="Emergency contact number"
              type="tel"
              autoComplete="tel"
              isRequired
              value={values.emergencyContact}
              onChange={(event) => setField('emergencyContact', event.target.value)}
              error={errors.emergencyContact}
              placeholder="Enter emergency phone number"
            />
          </div>
        </section>
      )}

      {currentStep === 0 && activeRole === 'doctor' && (
        <section className="profile-setup-step-content">
          <div className="profile-setup-section-heading">
            <UserIcon aria-hidden="true" />
            <div>
              <h2>Account details</h2>
              <p>These details are linked to your AAROVYA sign-in account.</p>
            </div>
          </div>
          {accountSummary}
        </section>
      )}

      {currentStep === 1 && activeRole === 'doctor' && (
        <section className="profile-setup-step-content">
          <div className="profile-setup-section-heading">
            <Stethoscope aria-hidden="true" />
            <div>
              <h2>Professional registration</h2>
              <p>Enter the details required to create your professional profile.</p>
            </div>
          </div>
          <div className="profile-setup-fields-grid">
            <Input
              label="Specialization"
              isRequired
              value={values.specialization}
              onChange={(event) => setField('specialization', event.target.value)}
              error={errors.specialization}
              placeholder="e.g. Cardiology"
            />
            <Input
              label="Qualification"
              isRequired
              value={values.qualification}
              onChange={(event) => setField('qualification', event.target.value)}
              error={errors.qualification}
              placeholder="e.g. MBBS, MD"
            />
            <Input
              label="Medical registration number"
              isRequired
              value={values.medicalRegistrationNumber}
              onChange={(event) => setField('medicalRegistrationNumber', event.target.value)}
              error={errors.medicalRegistrationNumber}
              placeholder="Enter registration number"
            />
            <Input
              label="Years of experience"
              type="number"
              min="0"
              step="1"
              isRequired
              value={values.yearsOfExperience}
              onChange={(event) => setField('yearsOfExperience', event.target.value)}
              error={errors.yearsOfExperience}
              placeholder="e.g. 5"
            />
          </div>
        </section>
      )}

      {currentStep === 2 && activeRole === 'doctor' && (
        <section className="profile-setup-step-content">
          <div className="profile-setup-section-heading">
            <MapPin aria-hidden="true" />
            <div>
              <h2>Practice location</h2>
              <p>Provide the clinic address associated with your medical registration.</p>
            </div>
          </div>
          <div className="profile-setup-fields-grid profile-setup-fields-grid-single">
            <Input
              label="Clinic address"
              isRequired
              value={values.clinicAddress}
              onChange={(event) => setField('clinicAddress', event.target.value)}
              error={errors.clinicAddress}
              placeholder="Enter the complete clinic address"
              autoComplete="street-address"
            />
          </div>
        </section>
      )}

      {currentStep === 0 && activeRole === 'laboratory' && (
        <section className="profile-setup-step-content">
          <div className="profile-setup-section-heading">
            <FlaskConical aria-hidden="true" />
            <div>
              <h2>Laboratory details</h2>
              <p>Set the laboratory identity and primary contact person.</p>
            </div>
          </div>
          <div className="profile-setup-account-summary profile-setup-account-summary-compact">
            <div>
              <span>Sign-in account</span>
              <strong>{user?.email || '—'}</strong>
            </div>
            <div>
              <span>Mobile number</span>
              <strong>{user?.phone || '—'}</strong>
            </div>
          </div>
          <div className="profile-setup-fields-grid">
            <Input
              label="Laboratory name"
              isRequired
              value={values.laboratoryName}
              onChange={(event) => setField('laboratoryName', event.target.value)}
              error={errors.laboratoryName}
              placeholder="Enter the registered laboratory name"
            />
            <Input
              label="Contact person"
              isRequired
              value={values.contactPerson}
              onChange={(event) => setField('contactPerson', event.target.value)}
              error={errors.contactPerson}
              placeholder="Name of the primary contact"
            />
          </div>
        </section>
      )}

      {currentStep === 1 && activeRole === 'laboratory' && (
        <section className="profile-setup-step-content">
          <div className="profile-setup-section-heading">
            <IdCard aria-hidden="true" />
            <div>
              <h2>Laboratory registration</h2>
              <p>Provide the registration number linked to this laboratory.</p>
            </div>
          </div>
          <div className="profile-setup-fields-grid profile-setup-fields-grid-single">
            <Input
              label="Laboratory registration number"
              isRequired
              value={values.registrationNumber}
              onChange={(event) => setField('registrationNumber', event.target.value)}
              error={errors.registrationNumber}
              placeholder="Enter laboratory registration number"
            />
          </div>
        </section>
      )}

      {currentStep === 2 && activeRole === 'laboratory' && (
        <section className="profile-setup-step-content">
          <div className="profile-setup-section-heading">
            <Building2 aria-hidden="true" />
            <div>
              <h2>Laboratory address</h2>
              <p>Use the address that should appear on laboratory profile records.</p>
            </div>
          </div>
          <div className="profile-setup-fields-grid profile-setup-fields-grid-single">
            <Input
              label="Laboratory address"
              isRequired
              value={values.laboratoryAddress}
              onChange={(event) => setField('laboratoryAddress', event.target.value)}
              error={errors.laboratoryAddress}
              placeholder="Enter the complete laboratory address"
              autoComplete="street-address"
            />
          </div>
        </section>
      )}

      {currentStep === 3 && (
        <section className="profile-setup-step-content profile-setup-review">
          <div className="profile-setup-section-heading">
            <ShieldCheck aria-hidden="true" />
            <div>
              <h2>Review your profile</h2>
              <p>Confirm each section before securely saving it to your AAROVYA profile.</p>
            </div>
          </div>
          {reviewContent}
          <div className="profile-setup-confirmation">
            <CheckCircle2 aria-hidden="true" />
            <span>
              {IS_BACKEND_CONFIGURED
                ? `Your details will be saved securely to the ${roleDisplayName.toLowerCase()} profile.`
                : 'Demo preview only. Your profile details will not be saved.'}
            </span>
          </div>
        </section>
      )}
    </>
  );

  const formContent = (
    <div className="profile-form-shell profile-setup-form-shell">
      {IS_BACKEND_CONFIGURED ? (
        profileLoadError ? (
          <div className="profile-setup-alert profile-setup-alert-error" role="alert">
            <AlertCircle aria-hidden="true" />
            <span>{profileLoadError}</span>
            <button type="button" onClick={loadProfile} aria-label="Retry loading profile">
              <RotateCcw aria-hidden="true" />
              Retry
            </button>
          </div>
        ) : null
      ) : (
        <div className="profile-setup-alert profile-setup-alert-warning" role="status">
          <AlertCircle aria-hidden="true" />
          <span>
            Demo mode: profile details are not saved. Completing setup opens a preview dashboard.
          </span>
        </div>
      )}

      <div className={`profile-stepper-box profile-setup-stepper-box profile-setup-stepper-${activeRole}`}>
        <Stepper
          steps={steps}
          currentStepIndex={currentStep}
          onStepClick={(index) => {
            if (index < currentStep) handleEditStep(index);
          }}
        />
        <span className="profile-setup-step-count" aria-live="polite">
          Step {currentStep + 1} of {steps.length}
        </span>
      </div>

      <form
        ref={formRef}
        className="profile-form-element profile-setup-form"
        noValidate
        onSubmit={
          currentStep === steps.length - 1
            ? handleSaveProfile
            : (event) => {
                event.preventDefault();
                handleNextStep();
              }
        }
      >
        <div className="profile-form-body profile-setup-form-body" ref={formBodyRef}>
          {profileLoading ? (
            <div className="profile-setup-loading" role="status" aria-live="polite">
              <span className="profile-setup-spinner" aria-hidden="true" />
              Loading your saved profile…
            </div>
          ) : (
            stepContent
          )}
        </div>

        {saveError && (
          <div className="profile-setup-alert profile-setup-alert-error" role="alert">
            <AlertCircle aria-hidden="true" />
            <span>{saveError}</span>
          </div>
        )}

        <div className="profile-form-actions profile-setup-actions">
          {currentStep > 0 ? (
            <Button
              type="button"
              variant="outline"
              size="md"
              disabled={profileLoading || isSaving}
              onClick={() => {
                setErrors({});
                setCurrentStep((previous) => previous - 1);
              }}
              leftIcon={<ArrowLeft className="h-4 w-4" />}
            >
              Back
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="md"
              onClick={handleCancel}
            >
              {isEditMode ? 'Cancel' : 'Sign out'}
            </Button>
          )}

          {currentStep < steps.length - 1 ? (
            <Button
              type="button"
              variant="primary"
              size="md"
              disabled={profileLoading || !!profileLoadError}
              onClick={handleNextStep}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Continue
            </Button>
          ) : (
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSaving}
              disabled={
                profileLoading ||
                !!profileLoadError
              }
              leftIcon={<ShieldCheck className="h-4 w-4" />}
            >
              {isEditMode ? 'Save profile' : 'Complete setup'}
            </Button>
          )}
        </div>
      </form>
    </div>
  );

  const profileHeader = (
    <div className={`auth-registration-badge profile-setup-role-badge profile-setup-role-${activeRole}`}>
      {activeRole === 'patient' ? (
        <HeartPulse aria-hidden="true" />
      ) : activeRole === 'doctor' ? (
        <Stethoscope aria-hidden="true" />
      ) : (
        <FlaskConical aria-hidden="true" />
      )}
      <span>{roleDisplayName} profile setup</span>
      <span className="profile-setup-secure-label">
        <ShieldCheck aria-hidden="true" />
        Secure setup
      </span>
    </div>
  );

  if (!isAuthenticated || !user || !role) {
    return <Navigate to="/auth" replace />;
  }
  if (role === 'admin') {
    return <Navigate to={getDashboardPathForRole(role)} replace />;
  }
  if (!isEditMode && user.isProfileComplete) {
    return <Navigate to={getDashboardPathForRole(role)} replace />;
  }

  if (isEmbeddedInDashboard) {
    return (
      <div className="profile-page w-full profile-setup-dashboard-edit">
        <header className="patient-page-heading doctor-page-heading lab-page-heading profile-page-header pb-4 border-b border-borderLight flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h1 className="type-page-title">My Profile</h1>
            <p className="text-[15px] text-textSecondary mt-1">
              Review and update your account and {roleDisplayName.toLowerCase()} profile.
            </p>
          </div>
          <span className="profile-role-badge inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-50 border border-primary/30 text-primary text-sm font-bold w-fit flex-shrink-0">
            <UserIcon className="h-4 w-4" aria-hidden="true" />
            <span>{roleDisplayName} Account</span>
          </span>
        </header>

        <div className="profile-grid grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="profile-form-card xl:col-span-8 aarovya-card p-6 sm:p-8 border-t-4 border-t-primary">
            {formContent}
          </div>
          <aside className="profile-sidebar xl:col-span-4 space-y-4">
            <div className="profile-overview-card aarovya-card p-6 border-t-4 border-t-primary space-y-4">
              <div className="flex items-center gap-3.5 pb-4 border-b border-borderLight">
                <div className="w-12 h-12 rounded-xl bg-primary text-white font-bold text-lg flex items-center justify-center flex-shrink-0">
                  {(user.name || roleDisplayName).charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-textPrimary truncate">{user.name}</h2>
                  <p className="text-[13px] text-textSecondary truncate">{user.email}</p>
                </div>
              </div>
              <div className="profile-overview-list space-y-2.5 text-sm">
                <div className="profile-overview-row flex items-center justify-between p-3 rounded-xl bg-background border border-borderLight">
                  <span className="text-textSecondary font-medium">Portal role</span>
                  <span className="font-bold text-primary">{roleDisplayName}</span>
                </div>
                <div className="profile-overview-row flex items-center justify-between p-3 rounded-xl bg-background border border-borderLight">
                  <span className="text-textSecondary font-medium">Mobile</span>
                  <span className="font-semibold text-textPrimary">{user.phone || 'Not set'}</span>
                </div>
                <div className="profile-overview-row flex items-center justify-between p-3 rounded-xl bg-background border border-borderLight">
                  <span className="text-textSecondary font-medium">
                    {activeRole === 'patient' ? 'Blood group' : 'Registration ID'}
                  </span>
                  <span className="font-semibold text-textPrimary">
                    {activeRole === 'patient'
                      ? values.bloodGroup || 'Not set'
                      : activeRole === 'doctor'
                      ? values.medicalRegistrationNumber || 'Not set'
                      : values.registrationNumber || 'Not set'}
                  </span>
                </div>
              </div>
            </div>
            <div className="profile-sections-card aarovya-card p-5 space-y-3 border-t-4 border-t-primary">
              <h3 className="text-sm font-bold text-textPrimary">Profile sections</h3>
              <div className="profile-sections-list space-y-2.5">
                {steps.map((step, index) => (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => handleEditStep(index)}
                    className={`profile-section-item w-full text-left px-3.5 py-2.5 rounded-xl border-2 text-sm flex items-center justify-between ${
                      currentStep === index
                        ? 'bg-primary-50 border-primary/40 text-primary font-bold'
                        : 'bg-background/70 border-borderLight text-textPrimary font-semibold'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-white border border-borderLight text-xs font-bold flex items-center justify-center">
                        {index + 1}
                      </span>
                      {step.title}
                    </span>
                    <span className="text-xs text-textSecondary">{step.description}</span>
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  if (location.pathname === '/profile/edit') {
    return (
      <AuthLayout
        role={role}
        formMaxWidth="xl"
        title="Account Profile Settings"
        subtitle="Update the details associated with your AAROVYA profile."
      >
        {formContent}
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      role={role}
      centeredProfileSetup
      formMaxWidth="xl"
      title={`Complete Your ${roleDisplayName} Profile`}
      subtitle="Add the details needed to set up your secure AAROVYA portal."
      headerContent={profileHeader}
    >
      {formContent}
    </AuthLayout>
  );
};
