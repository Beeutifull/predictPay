import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Client } from '../../types';
import Button from '../ui/Button';
import Input from '../ui/Input';

const clientSchema = z.object({
  name: z.string().min(1, 'Client name is required'),
  email: z.string().email('Please enter a valid email').or(z.string().length(0)),
  phone: z.string().optional(),
});

type ClientFormValues = z.infer<typeof clientSchema>;

interface ClientFormProps {
  client?: Partial<Client>;
  onSubmit: (data: ClientFormValues) => void;
  isLoading?: boolean;
}

const ClientForm = ({ client, onSubmit, isLoading = false }: ClientFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ClientFormValues>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      name: client?.name || '',
      email: client?.email || '',
      phone: client?.phone || '',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Input label="Client Name" fullWidth error={errors.name?.message} {...register('name')} />

      <Input
        label="Email Address"
        type="email"
        fullWidth
        error={errors.email?.message}
        {...register('email')}
      />

      <Input label="Phone Number" fullWidth error={errors.phone?.message} {...register('phone')} />

      <div className="flex justify-end">
        <Button type="submit" isLoading={isLoading}>
          {client?.id ? 'Update Client' : 'Add Client'}
        </Button>
      </div>
    </form>
  );
};

export default ClientForm;
