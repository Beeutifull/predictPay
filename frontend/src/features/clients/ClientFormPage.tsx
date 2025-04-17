import { useNavigate, useParams } from 'react-router-dom';

import ClientForm from '../../components/forms/ClientForm';
import Button from '../../components/ui/Button';
import { useClient, useCreateClient, useUpdateClient } from '../../hooks/useClients';

const ClientFormPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = id !== 'new';

  const { data: client, isLoading: isClientLoading } = useClient(isEditing && id ? id : '');

  const createClientMutation = useCreateClient();
  const updateClientMutation = useUpdateClient();

  const handleSubmit = (data: any) => {
    if (isEditing && client) {
      updateClientMutation.mutate(
        {
          id: client.id,
          ...data,
        },
        {
          onSuccess: updatedClient => {
            navigate(`/clients/${updatedClient.id}`);
          },
        }
      );
    } else {
      createClientMutation.mutate(data, {
        onSuccess: newClient => {
          navigate(`/clients/${newClient.id}`);
        },
      });
    }
  };

  // Handle loading states
  if (isEditing && isClientLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-t-2 border-primary-600"></div>
      </div>
    );
  }

  // If we're editing and the client doesn't exist, redirect to the new client form
  if (isEditing && !client) {
    navigate('/clients/new');
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditing ? 'Edit Client' : 'Add Client'}
        </h1>
        <Button
          variant="outline"
          onClick={() => navigate(isEditing ? `/clients/${id}` : '/clients')}
        >
          Cancel
        </Button>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <ClientForm
          client={client}
          onSubmit={handleSubmit}
          isLoading={createClientMutation.isLoading || updateClientMutation.isLoading}
        />
      </div>
    </div>
  );
};

export default ClientFormPage;
