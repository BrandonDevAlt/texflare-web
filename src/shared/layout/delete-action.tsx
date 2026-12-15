import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { describeError } from '../api/error-message';
import { Alert } from '../ui/alert';
import { Button } from '../ui/button';
import { ConfirmDialog } from '../ui/confirm-dialog';

/** "Eliminar" with its confirmation; errors show under the control bar. */
export function DeleteAction({
  title,
  description,
  onDelete,
  pending,
  onError,
}: {
  title: string;
  description?: string;
  onDelete: () => Promise<void>;
  pending: boolean;
  onError: (message: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Trash2 aria-hidden="true" />
        Eliminar
      </Button>
      <ConfirmDialog
        open={open}
        title={title}
        {...(description ? { description } : {})}
        isPending={pending}
        onCancel={() => setOpen(false)}
        onConfirm={() => {
          void onDelete()
            .catch((cause: unknown) => onError(describeError(cause)))
            .finally(() => setOpen(false));
        }}
      />
    </>
  );
}

export function RecordError({ message }: { message: string | undefined }) {
  return message ? <Alert tone="error">{message}</Alert> : null;
}
