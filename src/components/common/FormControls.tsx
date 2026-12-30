import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { cn } from '../../utils/cn';

const controlBase =
  'w-full rounded-lg border border-hairline bg-surface text-ink placeholder:text-ink-muted/75 transition-colors duration-150 focus:border-accent focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed';

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(controlBase, 'min-h-[44px] sm:min-h-[40px] px-3.5 py-2 text-sm', className)}
      {...props}
    />
  ),
);
Input.displayName = 'Input';

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(controlBase, 'px-3.5 py-2.5 text-sm leading-relaxed resize-y', className)}
    {...props}
  />
));
Textarea.displayName = 'Textarea';

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(controlBase, 'min-h-[44px] sm:min-h-[40px] px-3.5 py-2 text-sm cursor-pointer', className)}
      {...props}
    >
      {children}
    </select>
  ),
);
Select.displayName = 'Select';

interface FieldProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  rightSlot?: ReactNode;
  children: ReactNode;
}

export function Field({ label, htmlFor, hint, error, rightSlot, children }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={htmlFor}
          className="text-sm font-medium text-ink"
        >
          {label}
        </label>
        {rightSlot}
      </div>
      {children}
      {error ? (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-ink-muted">{hint}</p>
      ) : null}
    </div>
  );
}
