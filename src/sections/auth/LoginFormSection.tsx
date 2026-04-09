import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import SectionWrapper from '../../components/layout/SectionWrapper';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginFormSection() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    setError('');
    try {
      await login({ email: data.email, password: data.password });
      navigate('/');
    } catch {
      setError('Invalid email or password. Try: sakura@coswave.lk');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SectionWrapper>
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <p className="font-mono text-[10px] tracking-[0.35em] uppercase text-white/45 mb-4 text-center">Sign In</p>
            <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight mb-3">Welcome back</h1>
            <p className="text-white/50">Sign in to your CosWave account</p>
          </div>

          {error && (
            <div className="mb-6 p-3 rounded-lg border border-white/[0.08] bg-white/[0.03] text-white/60 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="Email"
              type="email"
              placeholder="you@coswave.lk"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password')}
            />
            <Button type="submit" fullWidth loading={loading}>
              Sign In
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-white/50">
            Don't have an account?{' '}
            <Link to="/register" className="text-white/70 hover:text-white transition-colors">
              Create one
            </Link>
          </p>

          <div className="mt-8 p-4 rounded-lg border border-white/[0.06] bg-white/[0.02]">
            <p className="font-mono text-[10px] uppercase tracking-wider text-white/50 mb-1.5">Demo accounts</p>
            <p className="text-xs text-white/40">sakura@coswave.lk &middot; naruto@coswave.lk &middot; admin@coswave.lk</p>
            <p className="text-xs text-white/40 mt-1">Any password works in demo mode</p>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
