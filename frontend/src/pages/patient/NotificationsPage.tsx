import React, { useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { Tabs } from '../../components/common/Tabs';
import { useNotifications } from '../../context/NotificationContext';
import { NotificationService } from '../../services/api';
import { mockNotificationPreferences } from '../../data/mockData';
import { NotificationPreferences, NotificationItem } from '../../types';
import {
  Bell,
  CheckCheck,
  Calendar,
  FileText,
  UserCheck,
  Shield,
  ChevronRight,
  Sliders,
  Eye,
  EyeOff,
  Check,
  Smartphone,
  Mail,
  MessageSquare,
  Lock,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const NotificationsPage: React.FC = () => {
  const { notifications, markAsRead, markAllAsRead, showToast } = useNotifications();
  const [activeTab, setActiveTab] = useState<'all' | 'appointment' | 'record' | 'access' | 'system'>('all');
  const [preferences, setPreferences] = useState<NotificationPreferences>(mockNotificationPreferences);
  const [isPreferencesModalOpen, setIsPreferencesModalOpen] = useState(false);
  const [unmaskedItems, setUnmaskedItems] = useState<Record<string, boolean>>({});

  const filtered = notifications.filter(n =>
    activeTab === 'all' ? true : n.category === activeTab
  );

  const icons: Record<string, React.ReactNode> = {
    appointment: <Calendar className="w-4 h-4 text-sky-600" />,
    record: <FileText className="w-4 h-4 text-emerald-600" />,
    access: <UserCheck className="w-4 h-4 text-amber-600" />,
    system: <Shield className="w-4 h-4 text-primary" />,
    security: <Lock className="w-4 h-4 text-rose-600" />,
  };

  const toggleMask = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setUnmaskedItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    await NotificationService.updatePreferences(preferences);
    setIsPreferencesModalOpen(false);
    showToast('Notification and privacy preferences saved successfully.', 'success');
  };

  return (
    <div className="space-y-6 w-full">
      <PageHeader
        title="Notifications & Alerts"
        subtitle="Clinical alerts, verification updates, appointment reminders, and access authorizations"
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsPreferencesModalOpen(true)}
              leftIcon={<Sliders className="w-4 h-4" />}
            >
              Alert Preferences
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={markAllAsRead}
              leftIcon={<CheckCheck className="w-4 h-4" />}
            >
              Mark All Read
            </Button>
          </div>
        }
      />

      {/* Sensitive Data Masking Banner */}
      {preferences.maskSensitiveDiagnosis && (
        <div className="p-3.5 rounded-2xl bg-surface border-[1.5px] border-borderLight border-l-4 border-l-primary shadow-card text-xs text-textSecondary flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <EyeOff className="w-4 h-4 text-primary flex-shrink-0" />
            <span>
              <strong>Sensitive Content Masking is Active:</strong> Diagnostic test names and findings are masked in alerts until clicked to protect your privacy.
            </span>
          </div>
          <button
            onClick={() => setIsPreferencesModalOpen(true)}
            className="text-xs font-bold text-primary hover:underline whitespace-nowrap"
          >
            Configure
          </button>
        </div>
      )}

      {/* Category Tabs */}
      <Tabs
        tabs={[
          { id: 'all', label: 'All Alerts', count: notifications.length, icon: <Bell className="w-4 h-4" /> },
          { id: 'appointment', label: 'Appointments', count: notifications.filter(n => n.category === 'appointment').length, icon: <Calendar className="w-4 h-4" /> },
          { id: 'record', label: 'Reports & Records', count: notifications.filter(n => n.category === 'record').length, icon: <FileText className="w-4 h-4" /> },
          { id: 'access', label: 'Consent & Access', count: notifications.filter(n => n.category === 'access').length, icon: <UserCheck className="w-4 h-4" /> },
          { id: 'system', label: 'System & Security', count: notifications.filter(n => n.category === 'system' || n.category === 'security').length, icon: <Shield className="w-4 h-4" /> },
        ]}
        activeTab={activeTab}
        onChange={(t) => setActiveTab(t as any)}
      />

      {/* Notifications List */}
      <div className="space-y-3">
        {filtered.length > 0 ? (
          filtered.map((item) => {
            const isUnmasked = unmaskedItems[item.id];
            const isSensitive = preferences.maskSensitiveDiagnosis && item.category === 'record';

            return (
              <div
                key={item.id}
                onClick={() => markAsRead(item.id)}
                className={`notification-card p-4 sm:p-5 rounded-3xl border-[1.5px] transition-all cursor-pointer flex items-start justify-between gap-4 shadow-card ${
                  !item.read
                    ? 'notification-card-unread bg-primary-50/45 border-primary/50 hover:border-primary'
                    : 'notification-card-read bg-surface border-borderLight hover:bg-surfaceElevated'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-2xl bg-slate-100 flex-shrink-0 mt-0.5">
                    {icons[item.category] || <Bell className="w-4 h-4" />}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-navy text-sm">{item.title}</h4>
                      {!item.read && (
                        <span className="w-2 h-2 rounded-full bg-primary" />
                      )}
                      <span className="text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.2 rounded font-semibold capitalize">
                        {item.deliveryState || 'delivered'}
                      </span>
                    </div>

                    <div className="text-xs text-textSecondary leading-relaxed flex items-center gap-2">
                      {isSensitive && !isUnmasked ? (
                        <span className="italic text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                          [Clinical report content masked for privacy]
                        </span>
                      ) : (
                        <span>{item.message}</span>
                      )}

                      {isSensitive && (
                        <button
                          type="button"
                          onClick={(e) => toggleMask(item.id, e)}
                          className="text-[11px] font-bold text-primary hover:underline flex items-center gap-1"
                        >
                          {isUnmasked ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          <span>{isUnmasked ? 'Mask' : 'Reveal'}</span>
                        </button>
                      )}
                    </div>

                    <span className="text-[11px] text-textSecondary font-medium block pt-1">
                      {item.timestamp}
                    </span>
                  </div>
                </div>

                {item.link && (
                  <Link to={item.link} className="p-2 rounded-xl text-primary hover:bg-primary-50 self-center">
                    <ChevronRight className="w-5 h-5" />
                  </Link>
                )}
              </div>
            );
          })
        ) : (
          <div className="p-12 text-center bg-white rounded-3xl border border-borderLight text-textSecondary text-xs">
            No notifications found in this category.
          </div>
        )}
      </div>

      {/* Notification Preferences Modal */}
      <Modal isOpen={isPreferencesModalOpen} onClose={() => setIsPreferencesModalOpen(false)} title="Notification & Privacy Preferences">
        <form onSubmit={handleSavePreferences} className="space-y-4 text-xs">
          <div className="space-y-3">
            <span className="font-bold text-navy uppercase tracking-wider text-[11px] block">Delivery Channels:</span>
            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer">
              <span className="flex items-center gap-2 font-semibold text-navy">
                <Mail className="w-4 h-4 text-primary" />
                Email Clinical Alerts
              </span>
              <input
                type="checkbox"
                checked={preferences.emailAlerts}
                onChange={(e) => setPreferences({ ...preferences, emailAlerts: e.target.checked })}
                className="w-4 h-4 text-primary rounded"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer">
              <span className="flex items-center gap-2 font-semibold text-navy">
                <Smartphone className="w-4 h-4 text-primary" />
                SMS Text Notifications
              </span>
              <input
                type="checkbox"
                checked={preferences.smsAlerts}
                onChange={(e) => setPreferences({ ...preferences, smsAlerts: e.target.checked })}
                className="w-4 h-4 text-primary rounded"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer">
              <span className="flex items-center gap-2 font-semibold text-navy">
                <MessageSquare className="w-4 h-4 text-emerald-600" />
                WhatsApp Health Channel
              </span>
              <input
                type="checkbox"
                checked={preferences.whatsappAlerts}
                onChange={(e) => setPreferences({ ...preferences, whatsappAlerts: e.target.checked })}
                className="w-4 h-4 text-primary rounded"
              />
            </label>
          </div>

          <div className="space-y-3 pt-2 border-t border-borderLight">
            <span className="font-bold text-navy uppercase tracking-wider text-[11px] block">Alert Categories:</span>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-navy font-medium">Critical Laboratory Abnormalities</span>
              <input
                type="checkbox"
                checked={preferences.criticalLabAlerts}
                onChange={(e) => setPreferences({ ...preferences, criticalLabAlerts: e.target.checked })}
                className="w-4 h-4 text-primary rounded"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-navy font-medium">Doctor Appointment Reminders (24h & 2h)</span>
              <input
                type="checkbox"
                checked={preferences.appointmentReminders}
                onChange={(e) => setPreferences({ ...preferences, appointmentReminders: e.target.checked })}
                className="w-4 h-4 text-primary rounded"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-navy font-medium">Third-Party Data Access Notices</span>
              <input
                type="checkbox"
                checked={preferences.consentRequests}
                onChange={(e) => setPreferences({ ...preferences, consentRequests: e.target.checked })}
                className="w-4 h-4 text-primary rounded"
              />
            </label>
          </div>

          <div className="pt-2 border-t border-borderLight">
            <label className="flex items-center justify-between p-3 rounded-xl bg-primary-50/50 border border-primary/20 cursor-pointer">
              <div className="space-y-0.5">
                <span className="font-bold text-navy block">Mask Sensitive Diagnosis in Push/SMS</span>
                <p className="text-[11px] text-textSecondary">
                  Replaces clinical diagnostic test names with generic labels in unauthenticated lockscreen alerts
                </p>
              </div>
              <input
                type="checkbox"
                checked={preferences.maskSensitiveDiagnosis}
                onChange={(e) => setPreferences({ ...preferences, maskSensitiveDiagnosis: e.target.checked })}
                className="w-4 h-4 text-primary rounded"
              />
            </label>
          </div>

          <div className="pt-4 flex justify-end gap-2 border-t border-borderLight">
            <Button variant="outline" size="sm" type="button" onClick={() => setIsPreferencesModalOpen(false)}>Cancel</Button>
            <Button variant="primary" size="sm" type="submit">Save Preferences</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
