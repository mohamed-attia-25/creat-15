import AuthForm from '@/components/auth-form';

export default function SignupPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.12),_transparent_18%),linear-gradient(120deg,#020617,#111827_60%,#0f172a)] px-4">
      <AuthForm mode="signup" />
    </main>
  );
}
