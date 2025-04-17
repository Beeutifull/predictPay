import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';

import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { useAuthStore } from '../../stores/authStore';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const LoginPage = () => {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const login = useAuthStore(state => state.login);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    setError(null);
    setIsLoading(true);

    try {
      await login(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'An error occurred during login. Please try again.'
      );
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900">Sign in to your account</h2>
      <p className="mt-2 text-sm text-gray-600">
        Or{' '}
        <Link to="/register" className="font-medium text-primary-600 hover:text-primary-500">
          create a new account
        </Link>
      </p>

      {error && <div className="mt-4 rounded-md bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-6">
        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          fullWidth
          error={errors.email?.message}
          {...register('email')}
        />

        <div>
          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            fullWidth
            error={errors.password?.message}
            {...register('password')}
          />
          <div className="mt-1 text-right">
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-primary-600 hover:text-primary-500"
            >
              Forgot your password?
            </Link>
          </div>
        </div>

        <Button type="submit" fullWidth isLoading={isLoading}>
          Sign in
        </Button>
      </form>
    </div>
  );
};

export default LoginPage;
