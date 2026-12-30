import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '../../components/common/Button';
import { Field, Input } from '../../components/common/FormControls';
import { authService } from '../../services/authService';

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
});

type Values = z.infer<typeof schema>;

export function ForgotPasswordPage() {
  const [submitting, setSubmitting] = useState(false);
  const [sentEmail, setSentEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: Values) => {
    setSubmitting(true);
    try {
      const res = await authService.requestPasswordReset(values.email);
      setSentEmail(values.email);
      toast.success(res.message);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to send recovery link.');
    } finally {
      setSubmitting(false);
    }
  };

  if (sentEmail) {
    return (
      <div className="space-y-5">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-success/10 text-success">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Check your inbox
          </h1>
          <p className="text-sm leading-relaxed text-ink-muted">
            We sent password recovery instructions to{' '}
            <span className="font-medium text-ink">{sentEmail}</span>. Follow the link to reset your password.
          </p>
        </div>
        <div className="flex flex-col gap-2.5 pt-2">
          <Button variant="outline" onClick={() => setSentEmail(null)}>
            Try another email
          </Button>
          <Link
            to="/login"
            className="inline-flex items-center justify-center gap-2 py-2 text-sm font-medium text-accent hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to sign in</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
          Reset your password
        </h1>
        <p className="text-sm text-ink-muted">
          Enter the email connected to your studio account and we will send a recovery link.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Field label="Email" htmlFor="reset-email" error={errors.email?.message}>
          <Input
            id="reset-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            {...register('email')}
          />
        </Field>

        <Button type="submit" loading={submitting} className="w-full" size="lg">
          Send recovery link
        </Button>
      </form>

      <Link
        to="/login"
        className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to sign in</span>
      </Link>
    </div>
  );
}
