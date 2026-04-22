import { useState, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';
import { useAuth } from '@/context/AuthContext';
import { Navigation, Loader2, Shield, User } from 'lucide-react';
import { toast } from 'sonner';

const Auth = () => {
  const { session, role, loading } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [tab, setTab] = useState<'admin' | 'user'>('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (session && role) {
      navigate(role === 'admin' ? '/admin' : '/', { replace: true });
    }
  }, [session, role, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (session) return <Navigate to="/" replace />;

  const isAdminTab = tab === 'admin';

  const handleGoogle = async () => {
    setBusy(true);
    try {
      const result = await lovable.auth.signInWithOAuth('google', {
        redirect_uri: `${window.location.origin}/`,
      });
      if (result.error) toast.error(result.error.message || 'Google sign-in failed');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Google sign-in failed');
    } finally {
      setBusy(false);
    }
  };

  const handleEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/` },
        });
        if (error) throw error;
        toast.success('Account created — check your email to confirm if needed.');
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (isAdminTab && data.user?.email !== 'ishajain1045@gmail.com') {
          await supabase.auth.signOut();
          toast.error('This account does not have admin privileges.');
          return;
        }
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md bg-card border border-border rounded-2xl shadow-xl p-6 sm:p-8">
        {/* Role Tabs */}
        <div className="flex rounded-xl bg-muted/50 p-1 mb-6">
          <button
            onClick={() => { setTab('user'); setMode('signin'); setEmail(''); setPassword(''); }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
              tab === 'user'
                ? 'bg-background shadow-sm text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <User className="w-4 h-4" />
            User
          </button>
          <button
            onClick={() => { setTab('admin'); setMode('signin'); setEmail(''); setPassword(''); }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
              tab === 'admin'
                ? 'bg-background shadow-sm text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Shield className="w-4 h-4" />
            Admin
          </button>
        </div>

        <div className="flex flex-col items-center text-center mb-6">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-3 ${
            isAdminTab ? 'bg-gradient-to-br from-amber-500 to-orange-600' : 'bg-campus-field'
          }`}>
            {isAdminTab ? <Shield className="w-6 h-6 text-white" /> : <Navigation className="w-6 h-6 text-primary-foreground" />}
          </div>
          <h1 className="text-2xl font-semibold text-foreground">
            {isAdminTab ? 'Admin Portal' : 'CampusNav'}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isAdminTab
              ? 'Sign in to manage campus maps'
              : mode === 'signin'
                ? 'Sign in to navigate your campus'
                : 'Create your account'}
          </p>
        </div>

        {!isAdminTab && <button
          onClick={handleGoogle}
          disabled={busy}
          className="w-full flex items-center justify-center gap-3 py-2.5 border border-border rounded-xl hover:bg-muted/50 transition-colors disabled:opacity-50 mb-4"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          <span className="text-sm font-medium">Continue with Google</span>
        </button>}

        {!isAdminTab && <div className="flex items-center gap-3 my-4">
          <div className="flex-1 h-px bg-border" />
          <span className="text-xs text-muted-foreground">or</span>
          <div className="flex-1 h-px bg-border" />
        </div>}

        <form onSubmit={handleEmail} className="space-y-3">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full py-2.5 px-3 bg-muted/50 border border-border rounded-xl text-sm outline-none focus:ring-2 focus:ring-campus-field/30"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            className="w-full py-2.5 px-3 bg-muted/50 border border-border rounded-xl text-sm outline-none focus:ring-2 focus:ring-campus-field/30"
          />
          <button
            type="submit"
            disabled={busy}
            className={`w-full py-2.5 text-white rounded-xl text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 ${
              isAdminTab ? 'bg-gradient-to-r from-amber-500 to-orange-600' : 'bg-campus-field'
            }`}
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : mode === 'signin' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        {!isAdminTab && (
          <button
            onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
            className="w-full text-center text-sm text-muted-foreground hover:text-foreground mt-4"
          >
            {mode === 'signin' ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
          </button>
        )}

        {isAdminTab && (
          <p className="text-xs text-muted-foreground text-center mt-4">
            Admin access is restricted. Only authorized accounts can sign in.
          </p>
        )}
      </div>
    </div>
  );
};

export default Auth;
