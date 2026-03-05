import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRegister } from '../../hooks/useAuth';
import Input from '../ui/Input';
import Button from '../ui/Button';

const registerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export default function RegisterForm() {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(registerSchema),
  });
  const registerMutation = useRegister();

  const onSubmit = (data) => registerMutation.mutate(data);

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Input label="Name" placeholder="Your full name" {...register('name')} error={errors.name?.message} />
      <Input label="Email" type="email" placeholder="you@example.com" {...register('email')} error={errors.email?.message} />
      <Input label="Password" type="password" placeholder="Min. 8 characters" {...register('password')} error={errors.password?.message} />
      {registerMutation.isError && (
        <div className="px-3.5 py-2.5 rounded-[10px] bg-red-500/15 border border-red-500/30 text-red-300 text-[13px] mb-4">
          {registerMutation.error?.response?.data?.error || 'Registration failed'}
        </div>
      )}
      <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
        {registerMutation.isPending ? 'Creating account...' : 'Create Account'}
      </Button>
    </form>
  );
}
