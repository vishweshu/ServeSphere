/**
 * ============================================================================
 * Source File: frontend/src/pages/auth/AdminLoginPage.tsx
 * Author: Written by Programmer / Developer
 * Project: ServeSphere - Volunteer & Community Service Management Portal
 * Description: Dedicated administrator login page with distinct visual identity,
 *              separate from the volunteer login flow.
 * ============================================================================
 */

import { useState } from 'react';
import { useForm as useHookForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import api from '@/utils/api';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/Card';
import { ShieldCheck, Lock, Sparkles } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore(state => state.login);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, setValue, formState: { errors } } = useHookForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const handleQuickAdminLogin = (email: string, password: string) => {
    setValue('email', email);
    setValue('password', password);
    void onSubmit({ email, password });
  };

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/login', data);
      // Verify user is actually an admin
      if (res.data.user.role !== 'ADMIN') {
        setError('Access denied. This login is for administrators only.');
        return;
      }
      login(res.data.user, res.data.token);
      navigate('/admin');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] p-4">
      <Card className="w-full max-w-md clay-card border-violet-500/30 shadow-xl">
        <CardHeader className="space-y-2 text-center">
          <div className="flex justify-center mb-2">
            <div className="h-14 w-14 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
              <ShieldCheck className="h-7 w-7 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl">Admin Portal</CardTitle>
          <CardDescription>Sign in to access the administrator dashboard</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none" htmlFor="admin-email">Admin Email</label>
              <Input id="admin-email" type="email" placeholder="admin@servesphere.demo" {...register('email')} />
              {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none" htmlFor="admin-password">Password</label>
              <Input id="admin-password" type="password" {...register('password')} />
              {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
            </div>
            
            {error && (
              <div className="p-3 rounded-md bg-destructive/10 border border-destructive/20">
                <p className="text-sm text-destructive text-center font-medium flex items-center justify-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" /> {error}
                </p>
              </div>
            )}
            
            <Button type="submit" className="w-full bg-violet-600 hover:bg-violet-700 text-white" disabled={isLoading}>
              {isLoading ? 'Authenticating...' : 'Sign In as Admin'}
            </Button>
          </form>

          <div className="mt-5 pt-4 border-t border-border/60 space-y-2.5">
            <p className="text-xs font-semibold text-muted-foreground flex items-center justify-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-violet-600" /> Instant 1-Click Demo Access
            </p>
            <Button
              type="button"
              variant="outline"
              disabled={isLoading}
              onClick={() => handleQuickAdminLogin('admin@servesphere.demo', 'Admin@12345')}
              className="w-full text-xs border-violet-500/40 text-violet-700 dark:text-violet-300 hover:bg-violet-500/10"
            >
              <ShieldCheck className="w-3.5 h-3.5 mr-1.5" /> 1-Click Demo Admin (Dr. Sarah Jenkins)
            </Button>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-2">
          <div className="w-full border-t pt-4">
            <p className="text-xs text-center text-muted-foreground">
              Not an administrator?{' '}
              <Link to="/login" className="text-primary hover:underline font-medium">Volunteer Login</Link>
            </p>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
