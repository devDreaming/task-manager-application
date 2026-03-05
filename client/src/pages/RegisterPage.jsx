import { Link } from 'react-router-dom';
import RegisterForm from '../components/auth/RegisterForm';

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-[400px]">
        <h1 className="text-2xl font-extrabold text-center mb-2 bg-gradient-to-r from-text-primary to-accent-purple bg-clip-text text-transparent">
          Create Account
        </h1>
        <p className="text-center text-sm text-text-secondary mb-7">Get started with Task Manager</p>
        <div className="bg-glass-card border border-glass-border rounded-2xl p-7 backdrop-blur-xl">
          <RegisterForm />
        </div>
        <p className="text-center text-[13px] text-text-secondary mt-5">
          Already have an account?{' '}
          <Link to="/login" className="text-accent-purple font-semibold no-underline hover:text-violet-400 transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
