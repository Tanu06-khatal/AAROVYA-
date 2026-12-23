import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { LabStaffLayout } from '../components/laboratory/LabStaffLayout';
import { AdminLayout } from '../components/admin/layout/AdminLayout';
import { ProtectedRoute } from './ProtectedRoute';

// Public Pages
import { LandingPage } from '../pages/public/LandingPage';
import { NotFoundPage } from '../pages/public/NotFoundPage';
import { UnauthorizedPage } from '../pages/public/UnauthorizedPage';
import { EmergencyBreakGlassAccess } from '../pages/public/EmergencyBreakGlassAccess';

// Auth Pages
import { AuthEntryPage } from '../pages/auth/AuthEntryPage';
import { UserRolePage } from '../pages/auth/UserRolePage';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { ProfileSetupPage } from '../pages/auth/ProfileSetupPage';
import { AdminLoginPage } from '../pages/auth/AdminLoginPage';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '../pages/auth/ResetPasswordPage';

// Patient Pages
import { PatientDashboard } from '../pages/patient/PatientDashboard';
import { HealthDocumentLocker } from '../pages/patient/HealthDocumentLocker';
import { UploadAndExtract } from '../pages/patient/UploadAndExtract';
import { DocumentVerification } from '../pages/patient/DocumentVerification';
import { ShareRecords } from '../pages/patient/ShareRecords';
import { DoctorAccessRequests } from '../pages/patient/DoctorAccessRequests';
import { UnifiedHealthTimeline } from '../pages/patient/UnifiedHealthTimeline';
import { AppointmentsFollowups } from '../pages/patient/AppointmentsFollowups';
import { PrescriptionManagement } from '../pages/patient/PrescriptionManagement';
import { MedicineReminder } from '../pages/patient/MedicineReminder';
import { EmergencyProfileQR } from '../pages/patient/EmergencyProfileQR';
import { FamilyHealthHub } from '../pages/patient/FamilyHealthHub';
import { NearbyHospitals } from '../pages/patient/NearbyHospitals';
import { HospitalDetails } from '../pages/patient/HospitalDetails';
import { GovernmentSchemes } from '../pages/patient/GovernmentSchemes';
import { AIHealthAssistant } from '../pages/patient/AIHealthAssistant';
import { ConsentPrivacyCenter } from '../pages/patient/ConsentPrivacyCenter';
import { NotificationsPage } from '../pages/patient/NotificationsPage';
import { HealthRecordExport } from '../pages/patient/HealthRecordExport';
import { InsuranceTracker } from '../pages/patient/InsuranceTracker';
import { VaccinationTracker } from '../pages/patient/VaccinationTracker';
import { HealthCalendar } from '../pages/patient/HealthCalendar';
import { MedicalExpenseTracker } from '../pages/patient/MedicalExpenseTracker';
import { HealthAnalytics } from '../pages/patient/HealthAnalytics';
import { SettingsSecurity } from '../pages/patient/SettingsSecurity';

// Doctor Pages
import { DoctorDashboard } from '../pages/doctor/DoctorDashboard';
import { DoctorAppointments } from '../pages/doctor/DoctorAppointments';
import { DoctorPatientRecords } from '../pages/doctor/DoctorPatientRecords';
import { DoctorPrescriptions } from '../pages/doctor/DoctorPrescriptions';

// Laboratory Pages
import { LabDashboard } from '../pages/laboratory/LabDashboard';
import { LabTestRequests } from '../pages/laboratory/LabTestRequests';
import { LabUploadReport } from '../pages/laboratory/LabUploadReport';
import { LabReportVerification } from '../pages/laboratory/LabReportVerification';

// Admin Pages
import { AdminDashboard } from '../pages/admin/AdminDashboard';
import { AdminUserVerification } from '../pages/admin/AdminUserVerification';
import { AdminAuditLogs } from '../pages/admin/AdminAuditLogs';
import { AdminSettings } from '../pages/admin/AdminSettings';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="/emergency/access" element={<EmergencyBreakGlassAccess />} />

      {/* Authentication Routes */}
      <Route path="/auth" element={<AuthEntryPage />} />
      <Route path="/auth/user/roles" element={<UserRolePage />} />
      <Route path="/auth/user/login/:role" element={<LoginPage />} />
      <Route path="/auth/user/register/:role" element={<RegisterPage />} />
      <Route path="/auth/admin/login" element={<AdminLoginPage />} />

      {/* Legacy Auth Redirects */}
      <Route path="/login" element={<Navigate to="/auth" replace />} />
      <Route path="/register" element={<Navigate to="/auth/user/roles" replace />} />
      <Route path="/admin/login" element={<Navigate to="/auth/admin/login" replace />} />

      {/* Shared Auth Utility Routes */}
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/profile/setup" element={<ProfileSetupPage />} />
      <Route path="/profile/edit" element={<ProfileSetupPage />} />

      {/* Patient Portal Routes — Strictly Protected for Patient Role */}
      <Route element={<ProtectedRoute allowedRoles={['patient']} />}>
        <Route path="/patient" element={<DashboardLayout />}>
          <Route index element={<Navigate to="/patient/dashboard" replace />} />
          <Route path="dashboard" element={<PatientDashboard />} />
          <Route path="profile" element={<ProfileSetupPage />} />
          <Route path="health-locker" element={<HealthDocumentLocker />} />
          <Route path="upload-record" element={<UploadAndExtract />} />
          <Route path="lab-reports" element={<DocumentVerification />} />
          <Route path="document-verification" element={<DocumentVerification />} />
          <Route path="share-records" element={<ShareRecords />} />
          <Route path="access-requests" element={<DoctorAccessRequests />} />
          <Route path="timeline" element={<UnifiedHealthTimeline />} />
          <Route path="appointments" element={<AppointmentsFollowups />} />
          <Route path="prescriptions" element={<PrescriptionManagement />} />
          <Route path="medicine-reminders" element={<MedicineReminder />} />
          <Route path="emergency-profile" element={<EmergencyProfileQR />} />
          <Route path="family" element={<FamilyHealthHub />} />
          <Route path="nearby-hospitals" element={<NearbyHospitals />} />
          <Route path="hospitals/:id" element={<HospitalDetails />} />
          <Route path="government-schemes" element={<GovernmentSchemes />} />
          <Route path="ai-assistant" element={<AIHealthAssistant />} />
          <Route path="consent" element={<ConsentPrivacyCenter />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="export" element={<HealthRecordExport />} />
          <Route path="insurance" element={<InsuranceTracker />} />
          <Route path="vaccinations" element={<VaccinationTracker />} />
          <Route path="calendar" element={<HealthCalendar />} />
          <Route path="expenses" element={<MedicalExpenseTracker />} />
          <Route path="analytics" element={<HealthAnalytics />} />
          <Route path="settings" element={<SettingsSecurity />} />
        </Route>
      </Route>

      {/* Doctor Portal Routes — Strictly Protected for Doctor Role */}
      <Route element={<ProtectedRoute allowedRoles={['doctor']} />}>
        <Route path="/doctor" element={<DashboardLayout />}>
          <Route index element={<Navigate to="/doctor/dashboard" replace />} />
          <Route path="dashboard" element={<DoctorDashboard />} />
          <Route path="profile" element={<ProfileSetupPage />} />
          <Route path="appointments" element={<DoctorAppointments />} />
          <Route path="schedule" element={<DoctorAppointments />} />
          <Route path="consultations" element={<DoctorPrescriptions initialTab="async_messages" />} />
          <Route path="authorized-patients" element={<DoctorPatientRecords />} />
          <Route path="patient-records" element={<DoctorPatientRecords />} />
          <Route path="clinical-notes" element={<DoctorPrescriptions initialTab="soap" />} />
          <Route path="prescriptions" element={<DoctorPrescriptions initialTab="rx" />} />
          <Route path="diagnostic-orders" element={<DoctorPrescriptions initialTab="labs" />} />
          <Route path="messages" element={<DoctorPrescriptions initialTab="async_messages" />} />
          <Route path="access-requests" element={<DoctorAccessRequests />} />
          <Route path="settings" element={<SettingsSecurity />} />
        </Route>
      </Route>

      {/* Laboratory Portal Routes — Strictly Protected for Laboratory Staff Role */}
      <Route element={<ProtectedRoute allowedRoles={['laboratory']} />}>
        <Route path="/laboratory" element={<LabStaffLayout />}>
          <Route index element={<Navigate to="/laboratory/dashboard" replace />} />
          <Route path="dashboard" element={<LabDashboard />} />
          <Route path="profile" element={<ProfileSetupPage />} />
          <Route path="test-requests" element={<LabTestRequests initialTab="bookings" />} />
          <Route path="pending-tests" element={<LabTestRequests initialTab="bookings" statusFilter="pending" />} />
          <Route path="in-progress" element={<LabTestRequests initialTab="specimens" />} />
          <Route path="upload-report" element={<LabUploadReport initialView="entry" />} />
          <Route path="report-verification" element={<LabReportVerification />} />
          <Route path="report-history" element={<LabUploadReport initialView="history" />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="verification" element={<LabDashboard openCredentialsOnMount />} />
          <Route path="settings" element={<SettingsSecurity />} />
        </Route>
      </Route>

      {/* Administrator Console Routes — Strictly Protected for Admin Role */}
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users" element={<AdminUserVerification />} />
          <Route path="patients" element={<AdminUserVerification initialMode="support" />} />
          <Route path="doctors" element={<AdminUserVerification initialTypeFilter="Doctor" />} />
          <Route path="laboratories" element={<AdminUserVerification initialTypeFilter="Laboratory" />} />
          <Route path="verifications" element={<AdminUserVerification initialTypeFilter="Doctor" />} />
          <Route path="lab-verifications" element={<AdminUserVerification initialTypeFilter="Laboratory" />} />
          <Route path="accounts" element={<AdminUserVerification />} />
          <Route path="audit-logs" element={<AdminAuditLogs />} />
          <Route path="security" element={<AdminAuditLogs />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="profile" element={<AdminSettings initialTab="profile" />} />
        </Route>
      </Route>

      {/* 404 Catch-All */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};
