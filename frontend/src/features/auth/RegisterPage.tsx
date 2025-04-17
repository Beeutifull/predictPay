import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { z } from 'zod';

import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { useAuthStore } from '../../stores/authStore';

const registerSchema = z
  .object({
    email: z.string().email('Please enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        'Password must contain at least one uppercase letter, one lowercase letter, and one number'
      ),
    confirmPassword: z.string(),
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    companyName: z.string().min(1, 'Company name is required'),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

const RegisterPage = () => {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const register = useAuthStore(state => state.register);

  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setError(null);
    setIsLoading(true);

    try {
      await register({
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
        companyName: data.companyName,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'An error occurred during registration. Please try again.'
      );
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900">Create your account</h2>
      <p className="mt-2 text-sm text-gray-600">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">
          Sign in
        </Link>
      </p>

      {error && <div className="mt-4 rounded-md bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Input
            label="First name"
            autoComplete="given-name"
            fullWidth
            error={errors.firstName?.message}
            {...registerField('firstName')}
          />

          <Input
            label="Last name"
            autoComplete="family-name"
            fullWidth
            error={errors.lastName?.message}
            {...registerField('lastName')}
          />
        </div>

        <Input
          label="Company name"
          fullWidth
          error={errors.companyName?.message}
          {...registerField('companyName')}
        />

        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          fullWidth
          error={errors.email?.message}
          {...registerField('email')}
        />

        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          fullWidth
          error={errors.password?.message}
          {...registerField('password')}
        />

        <Input
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          fullWidth
          error={errors.confirmPassword?.message}
          {...registerField('confirmPassword')}
        />

        <Button type="submit" fullWidth isLoading={isLoading}>
          Create account
        </Button>
      </form>

      <p className="mt-6 text-xs text-gray-500">
        By creating an account, you agree to our{' '}
        {/* TODO
          Add links to Terms of Service and Privacy Policy
        */}
        {/*  eslint-disable-next-line jsx-a11y/anchor-is-valid */}
        <a href="#" className="font-medium text-primary-600 hover:text-primary-500">
          Terms of Service
        </a>{' '}
        and{' '}
        {/* TODO
          Add links to Terms of Service and Privacy Policy
        */}
        {/* eslint-disable-next-line jsx-a11y/anchor-is-valid */}
        <a href="#" className="font-medium text-primary-600 hover:text-primary-500">
          Privacy Policy
        </a>
        .
      </p>
    </div>
  );
};

export default RegisterPage;
