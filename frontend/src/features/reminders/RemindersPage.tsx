import { format } from 'date-fns';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Link } from 'react-router-dom';

import Button from '../../components/ui/Button';
import { api } from '../../lib/api';
import { Reminder, ReminderTemplate } from '../../types';

const RemindersPage = () => {
  const [activeTab, setActiveTab] = useState<'templates' | 'history'>('templates');
  const [showTemplateForm, setShowTemplateForm] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<ReminderTemplate | null>(null);

  const queryClient = useQueryClient();

  // Fetch reminder templates
  const { data: templates, isLoading: isTemplatesLoading } = useQuery(
    'reminder-templates',
    async () => {
      return api.get<ReminderTemplate[]>('/reminders/templates');
    }
  );

  // Fetch reminder history
  const { data: reminderHistory, isLoading: isHistoryLoading } = useQuery(
    'reminder-history',
    async () => {
      return api.get<Reminder[]>('/reminders');
    }
  );

  // Create or update template mutation
  const templateMutation = useMutation(
    (template: Partial<ReminderTemplate>) => {
      if (template.id) {
        return api.put<ReminderTemplate>(`/reminders/templates/${template.id}`, template);
      }
      return api.post<ReminderTemplate>('/reminders/templates', template);
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('reminder-templates');
        setShowTemplateForm(false);
        setSelectedTemplate(null);
      },
    }
  );

  // Delete template mutation
  const deleteTemplateMutation = useMutation(
    (id: number) => api.delete(`/reminders/templates/${id}`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('reminder-templates');
      },
    }
  );

  // Send manual reminder mutation
  const sendReminderMutation = useMutation(
    (data: { invoiceId: number; templateId: number }) => api.post('/reminders/send', data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('reminder-history');
      },
    }
  );

  const handleTemplateSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    templateMutation.mutate({
      id: selectedTemplate?.id,
      name: formData.get('name') as string,
      subject: formData.get('subject') as string,
      body: formData.get('body') as string,
      type: formData.get('type') as 'email' | 'sms',
      timing: parseInt(formData.get('timing') as string),
    });
  };

  const handleEditTemplate = (template: ReminderTemplate) => {
    setSelectedTemplate(template);
    setShowTemplateForm(true);
  };

  const handleDeleteTemplate = (id: number) => {
    if (confirm('Are you sure you want to delete this template?')) {
      deleteTemplateMutation.mutate(id);
    }
  };

  const getTimingLabel = (timing: number) => {
    if (timing < 0) {
      return `${Math.abs(timing)} days before due date`;
    } else if (timing > 0) {
      return `${timing} days after due date`;
    } else {
      return 'On due date';
    }
  };

  const getReminderStatusBadgeClasses = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'sent':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between space-y-4 sm:flex-row sm:items-center sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reminders</h1>
          <p className="text-sm text-gray-500">
            Manage your payment reminder templates and view sending history
          </p>
        </div>
        {activeTab === 'templates' && !showTemplateForm && (
          <Button
            variant="primary"
            onClick={() => {
              setSelectedTemplate(null);
              setShowTemplateForm(true);
            }}
          >
            New Template
          </Button>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            className={`border-b-2 px-1 py-4 text-sm font-medium ${
              activeTab === 'templates'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('templates')}
          >
            Templates
          </button>
          <button
            className={`border-b-2 px-1 py-4 text-sm font-medium ${
              activeTab === 'history'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('history')}
          >
            Sending History
          </button>
        </nav>
      </div>

      {/* Content */}
      {activeTab === 'templates' ? (
        showTemplateForm ? (
          <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-medium text-gray-900">
                {selectedTemplate ? 'Edit Template' : 'New Template'}
              </h2>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowTemplateForm(false);
                  setSelectedTemplate(null);
                }}
              >
                Cancel
              </Button>
            </div>

            <form onSubmit={handleTemplateSubmit}>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                    Template Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    defaultValue={selectedTemplate?.name || ''}
                    required
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="type" className="block text-sm font-medium text-gray-700">
                    Type
                  </label>
                  <select
                    id="type"
                    name="type"
                    defaultValue={selectedTemplate?.type || 'email'}
                    className="mt-1 block w-full rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-primary-500 sm:text-sm"
                  >
                    <option value="email">Email</option>
                    <option value="sms">SMS</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="timing" className="block text-sm font-medium text-gray-700">
                    Timing
                  </label>
                  <select
                    id="timing"
                    name="timing"
                    defaultValue={selectedTemplate?.timing || 0}
                    className="mt-1 block w-full rounded-md border border-gray-300 bg-white py-2 px-3 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-primary-500 sm:text-sm"
                  >
                    <option value="-7">7 days before due date</option>
                    <option value="-3">3 days before due date</option>
                    <option value="-1">1 day before due date</option>
                    <option value="0">On due date</option>
                    <option value="1">1 day after due date</option>
                    <option value="3">3 days after due date</option>
                    <option value="7">7 days after due date</option>
                    <option value="14">14 days after due date</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="subject" className="block text-sm font-medium text-gray-700">
                    Subject
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    defaultValue={selectedTemplate?.subject || ''}
                    required
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Available variables: {'{client_name}'}, {'{invoice_number}'}, {'{amount}'},{' '}
                    {'{due_date}'}
                  </p>
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="body" className="block text-sm font-medium text-gray-700">
                    Message
                  </label>
                  <textarea
                    id="body"
                    name="body"
                    rows={6}
                    defaultValue={selectedTemplate?.body || ''}
                    required
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Available variables: {'{client_name}'}, {'{invoice_number}'}, {'{amount}'},{' '}
                    {'{due_date}'}, {'{payment_link}'}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <Button type="submit" isLoading={templateMutation.isLoading}>
                  {selectedTemplate ? 'Update Template' : 'Create Template'}
                </Button>
              </div>
            </form>
          </div>
        ) : isTemplatesLoading ? (
          <div className="flex h-64 items-center justify-center rounded-lg border border-gray-200 bg-white shadow-sm">
            <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-t-2 border-primary-600"></div>
          </div>
        ) : templates && templates.length > 0 ? (
          <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Name
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Type
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Timing
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      Subject
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {templates.map(template => (
                    <tr key={template.id} className="hover:bg-gray-50">
                      <td className="whitespace-nowrap px-4 py-4 text-sm font-medium text-gray-900">
                        {template.name}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-500">
                        {template.type === 'email' ? 'Email' : 'SMS'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-500">
                        {getTimingLabel(template.timing)}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-500">
                        <div className="max-w-xs truncate">{template.subject}</div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-right text-sm font-medium">
                        <button
                          onClick={() => handleEditTemplate(template)}
                          className="mr-3 text-primary-600 hover:text-primary-900"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteTemplate(template.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-gray-200 bg-white p-4 text-center shadow-sm">
            <svg
              className="mb-4 h-12 w-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <p className="mb-2 text-lg font-medium text-gray-900">No reminder templates yet</p>
            <p className="mb-6 text-sm text-gray-500">
              Create templates to automate your payment reminders
            </p>
            <Button
              variant="primary"
              onClick={() => {
                setSelectedTemplate(null);
                setShowTemplateForm(true);
              }}
            >
              Create First Template
            </Button>
          </div>
        )
      ) : isHistoryLoading ? (
        <div className="flex h-64 items-center justify-center rounded-lg border border-gray-200 bg-white shadow-sm">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-t-2 border-primary-600"></div>
        </div>
      ) : reminderHistory && reminderHistory.length > 0 ? (
        <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Invoice
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Template
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Sent At
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {reminderHistory.map(reminder => (
                  <tr key={reminder.id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-4 py-4 text-sm">
                      <Link
                        to={`/invoices/${reminder.invoiceId}`}
                        className="font-medium text-primary-600 hover:text-primary-500"
                      >
                        Invoice #{reminder.invoiceId}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-500">
                      Template #{reminder.templateId}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-sm">
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${getReminderStatusBadgeClasses(
                          reminder.status
                        )}`}
                      >
                        {reminder.status.charAt(0).toUpperCase() + reminder.status.slice(1)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-500">
                      {reminder.sentAt
                        ? format(new Date(reminder.sentAt), 'MMM d, yyyy, HH:mm')
                        : 'Not sent yet'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-gray-200 bg-white p-4 text-center shadow-sm">
          <svg
            className="mb-4 h-12 w-12 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
            />
          </svg>
          <p className="mb-2 text-lg font-medium text-gray-900">No reminder history yet</p>
          <p className="text-sm text-gray-500">
            Reminder history will appear here once reminders are sent
          </p>
        </div>
      )}
    </div>
  );
};

export default RemindersPage;
