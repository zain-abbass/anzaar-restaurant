import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { Button, Text } from '@/src/components/ui';

export interface ConfirmDialogProps {
  readonly open: boolean;
  readonly title: string;
  readonly description: string;
  readonly confirmLabel?: string;
  readonly cancelLabel?: string;
  readonly isBusy?: boolean;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
}

/**
 * Accessible dark-luxury confirmation dialog guarding destructive admin actions.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  isBusy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isBusy) {
        onCancel();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, isBusy, onCancel]);

  if (!open) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-desc"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#080808]/85 p-4 backdrop-blur-sm"
    >
      <div
        className="fixed inset-0"
        onClick={() => {
          if (!isBusy) onCancel();
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md rounded-[8px] border border-[#34312A] bg-[#101010] p-6 shadow-[0_28px_64px_-16px_rgba(0,0,0,0.95)] space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#E07670]/45 bg-[#181818] text-[#E07670]">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2
                id="confirm-dialog-title"
                className="font-serif text-xl font-semibold text-[#FFFFFF]"
              >
                {title}
              </h2>
              <Text id="confirm-dialog-desc" variant="muted">
                {description}
              </Text>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close confirmation dialog"
            disabled={isBusy}
            onClick={onCancel}
            className="text-[#A39D93] hover:text-[#FFFFFF] disabled:opacity-40 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#34312A] pt-4">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={isBusy}
            onClick={onCancel}
          >
            {cancelLabel}
          </Button>
          <button
            type="button"
            disabled={isBusy}
            onClick={onConfirm}
            className="inline-flex min-h-[38px] items-center justify-center rounded-[4px] border border-[#E07670]/70 bg-[#E07670]/15 px-4 py-2 font-sans text-xs font-semibold text-[#E07670] transition-editorial hover:bg-[#E07670] hover:text-[#080808] disabled:opacity-50 cursor-pointer"
          >
            {isBusy ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
