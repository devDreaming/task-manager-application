import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLogin } from '../../hooks/useAuth';
import Input from '../ui/Input';
import Button from '../ui/Button';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export default function LoginForm() {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(loginSchema),
  });
  const login = useLogin();

  const onSubmit = (data) => login.mutate(data);

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Input label="Email" type="email" placeholder="you@example.com" {...register('email')} error={errors.email?.message} />
      <Input label="Password" type="password" placeholder="Enter your password" {...register('password')} error={errors.password?.message} />
      {login.isError && (
        <div className="px-3.5 py-2.5 rounded-[10px] bg-red-500/15 border border-red-500/30 text-red-300 text-[13px] mb-4">
          {login.error?.response?.data?.error || 'Login failed'}
        </div>
      )}
      <Button type="submit" className="w-full" disabled={login.isPending}>
        {login.isPending ? 'Signing in...' : 'Sign In'}
      </Button>
    </form>
  );
}
