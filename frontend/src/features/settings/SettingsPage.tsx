import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Link } from 'react-router-dom';
import { z } from 'zod';

import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { api } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import { Settings, Integration } from '../../types';

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState<'account' | 'company' | 'integrations'>('account');
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);
  const updateUser = useAuthStore(state => state.updateUser);

  // Fetch settings
  const { data: settings, isLoading: isSettingsLoading } = useQuery('settings', async () => {
    return api.get<Settings>('/settings');
  });

  // Fetch integrations
  const { data: integrations, isLoading: isIntegrationsLoading } = useQuery(
    'integrations',
    async () => {
      return api.get<Integration[]>('/integrations');
    }
  );

  // Update settings mutation
  const updateSettingsMutation = useMutation(
    (newSettings: Partial<Settings>) => api.put<Settings>('/settings', newSettings),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('settings');
      },
    }
  );

  // Update user mutation
  const updateUserMutation = useMutation(
    (userData: { firstName?: string; lastName?: string; email?: string; password?: string }) =>
      api.put('/auth/user', userData),
    {
      onSuccess: data => {
        updateUser(data);
      },
    }
  );

  // Update integration mutation
  const updateIntegrationMutation = useMutation(
    (integration: Partial<Integration>) =>
      api.put<Integration>(`/integrations/${integration.id}`, integration),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('integrations');
      },
    }
  );

  // Disconnect integration mutation
  const disconnectIntegrationMutation = useMutation(
    (id: number) => api.delete(`/integrations/${id}`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('integrations');
      },
    }
  );

  // Account form schema
  const accountSchema = z
    .object({
      firstName: z.string().min(1, 'First name is required'),
      lastName: z.string().min(1, 'Last name is required'),
      email: z.string().email('Please enter a valid email'),
      currentPassword: z.string().optional(),
      newPassword: z.string().min(8, 'Password must be at least 8 characters').optional(),
      confirmPassword: z.string().optional(),
    })
    .refine(
      data => {
        // If new password is provided, current password must be provided
        if (data.newPassword && !data.currentPassword) {
          return false;
        }
        return true;
      },
      {
        message: 'Current password is required',
        path: ['currentPassword'],
      }
    )
    .refine(
      data => {
        // If new password is provided, confirm password must match
        if (data.newPassword && data.newPassword !== data.confirmPassword) {
          return false;
        }
        return true;
      },
      {
        message: 'Passwords do not match',
        path: ['confirmPassword'],
      }
    );

  // Company form schema
  const companySchema = z.object({
    notificationEmail: z.string().email('Please enter a valid email').optional().or(z.literal('')),
    timezone: z.string(),
  });

  type AccountFormValues = z.infer<typeof accountSchema>;
  type CompanyFormValues = z.infer<typeof companySchema>;

  // Account form
  const {
    register: registerAccount,
    handleSubmit: handleSubmitAccount,
    formState: { errors: accountErrors },
  } = useForm<AccountFormValues>({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  // Company form
  const {
    register: registerCompany,
    handleSubmit: handleSubmitCompany,
    formState: { errors: companyErrors },
  } = useForm<CompanyFormValues>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      notificationEmail: settings?.notificationEmail || '',
      timezone: settings?.timezone || 'UTC',
    },
  });

  const onAccountSubmit = (data: AccountFormValues) => {
    const userData: any = {
      firstName: data.firstName,
      lastName: data.lastName,
    };

    // Only include these if they've changed
    if (data.email !== user?.email) {
      userData.email = data.email;
    }

    if (data.newPassword) {
      userData.currentPassword = data.currentPassword;
      userData.password = data.newPassword;
    }

    updateUserMutation.mutate(userData);
  };

  const onCompanySubmit = (data: CompanyFormValues) => {
    updateSettingsMutation.mutate(data);
  };

  const handleSync = (integrationId: number) => {
    updateIntegrationMutation.mutate({
      id: integrationId,
      status: 'connected',
    });
  };

  const handleDisconnect = (integrationId: number) => {
    if (confirm('Are you sure you want to disconnect this integration?')) {
      disconnectIntegrationMutation.mutate(integrationId);
    }
  };

  const getIntegrationStatusBadgeClasses = (status: string) => {
    switch (status) {
      case 'connected':
        return 'bg-green-100 text-green-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      case 'disconnected':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const timezones = [
    { value: 'UTC', label: 'UTC' },
    { value: 'America/New_York', label: 'Eastern Time (ET)' },
    { value: 'America/Chicago', label: 'Central Time (CT)' },
    { value: 'America/Denver', label: 'Mountain Time (MT)' },
    { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
    { value: 'Europe/London', label: 'London' },
    { value: 'Europe/Paris', label: 'Paris' },
    { value: 'Europe/Berlin', label: 'Berlin' },
    { value: 'Europe/Belgrade', label: 'Belgrade' },
    { value: 'Asia/Tokyo', label: 'Tokyo' },
    { value: 'Australia/Sydney', label: 'Sydney' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500">
          Manage your account, company settings, and integrations
        </p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            className={`border-b-2 px-1 py-4 text-sm font-medium ${
              activeTab === 'account'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('account')}
          >
            Account
          </button>
          <button
            className={`border-b-2 px-1 py-4 text-sm font-medium ${
              activeTab === 'company'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('company')}
          >
            Company
          </button>
          <button
            className={`border-b-2 px-1 py-4 text-sm font-medium ${
              activeTab === 'integrations'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('integrations')}
          >
            Integrations
          </button>
        </nav>
      </div>

      {/* Content */}
      {activeTab === 'account' && (
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-lg font-medium text-gray-900">Account Settings</h2>

          <form onSubmit={handleSubmitAccount(onAccountSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Input
                label="First Name"
                error={accountErrors.firstName?.message}
                {...registerAccount('firstName')}
              />

              <Input
                label="Last Name"
                error={accountErrors.lastName?.message}
                {...registerAccount('lastName')}
              />

              <Input
                label="Email Address"
                type="email"
                className="md:col-span-2"
                error={accountErrors.email?.message}
                {...registerAccount('email')}
              />

              <div className="col-span-full">
                <h3 className="mb-4 text-base font-medium text-gray-900">Change Password</h3>
              </div>

              <Input
                label="Current Password"
                type="password"
                error={accountErrors.currentPassword?.message}
                {...registerAccount('currentPassword')}
              />

              <div className="hidden md:block" />

              <Input
                label="New Password"
                type="password"
                error={accountErrors.newPassword?.message}
                {...registerAccount('newPassword')}
              />

              <Input
                label="Confirm New Password"
                type="password"
                error={accountErrors.confirmPassword?.message}
                {...registerAccount('confirmPassword')}
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit" isLoading={updateUserMutation.isLoading}>
                Save Changes
              </Button>
            </div>
          </form>
        </div>
      )}

      {activeTab === 'company' && (
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-lg font-medium text-gray-900">Company Settings</h2>

          {isSettingsLoading ? (
            <div className="flex h-40 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-t-2 border-primary-600"></div>
            </div>
          ) : (
            <form onSubmit={handleSubmitCompany(onCompanySubmit)} className="space-y-6">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <Input
                  label="Notification Email"
                  type="email"
                  helperText="Email address for system notifications"
                  error={companyErrors.notificationEmail?.message}
                  {...registerCompany('notificationEmail')}
                />

                <div>
                  <label
                    htmlFor="timezone"
                    className="mb-1 block text-sm font-medium text-gray-700"
                  >
                    Timezone
                  </label>
                  <select
                    id="timezone"
                    className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                    {...registerCompany('timezone')}
                  >
                    {timezones.map(timezone => (
                      <option key={timezone.value} value={timezone.value}>
                        {timezone.label}
                      </option>
                    ))}
                  </select>
                  {companyErrors.timezone?.message && (
                    <p className="mt-1 text-xs text-red-500">{companyErrors.timezone.message}</p>
                  )}
                </div>
              </div>

              <div className="flex justify-end">
                <Button type="submit" isLoading={updateSettingsMutation.isLoading}>
                  Save Changes
                </Button>
              </div>
            </form>
          )}
        </div>
      )}

      {activeTab === 'integrations' && (
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-lg font-medium text-gray-900">Integrations</h2>

          {isIntegrationsLoading ? (
            <div className="flex h-40 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-t-2 border-primary-600"></div>
            </div>
          ) : integrations && integrations.length > 0 ? (
            <div className="space-y-6">
              {integrations.map(integration => (
                <div key={integration.id} className="rounded-lg border border-gray-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-medium text-gray-900">
                        {integration.type.charAt(0).toUpperCase() + integration.type.slice(1)}
                      </h3>
                      <div className="mt-1 flex items-center">
                        <span
                          className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${getIntegrationStatusBadgeClasses(
                            integration.status
                          )}`}
                        >
                          {integration.status.charAt(0).toUpperCase() + integration.status.slice(1)}
                        </span>
                        {integration.lastSync && (
                          <span className="ml-2 text-xs text-gray-500">
                            Last synced:{' '}
                            {format(new Date(integration.lastSync), 'MMM d, yyyy, HH:mm')}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex space-x-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSync(integration.id)}
                        isLoading={updateIntegrationMutation.isLoading}
                      >
                        Sync Now
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600 hover:bg-red-50 hover:text-red-700"
                        onClick={() => handleDisconnect(integration.id)}
                        isLoading={disconnectIntegrationMutation.isLoading}
                      >
                        Disconnect
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-gray-200 p-6 text-center">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No integrations</h3>
              <p className="mt-1 text-sm text-gray-500">
                Connect your accounting software to start importing data.
              </p>
              <div className="mt-6">
                <Button as={Link} to="/integrations/connect" variant="primary">
                  Connect Integration
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SettingsPage;
