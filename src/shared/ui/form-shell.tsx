import { useState, type ReactNode } from 'react';
import { Button } from './button';
import { FormStatusProvider } from './form-status';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './dialog';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from './sheet';

interface FormShellProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
}

function useDiscardGuard(onClose: () => void) {
  const [dirty, setDirty] = useState(false);
  const [confirming, setConfirming] = useState(false);

  function requestClose() {
    if (dirty) setConfirming(true);
    else onClose();
  }

  return {
    setDirty,
    confirming,
    keepEditing: () => setConfirming(false),
    discard: () => {
      setConfirming(false);
      onClose();
    },
    requestClose,
  };
}

function DiscardBar({
  onKeep,
  onDiscard,
}: {
  onKeep: () => void;
  onDiscard: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-warning-soft px-4 py-3 text-sm text-warning-soft-fg"
    >
      <span>Hay cambios sin guardar. ¿Descartarlos?</span>
      <span className="flex gap-2">
        <Button size="sm" variant="outline" onClick={onKeep}>
          Seguir editando
        </Button>
        <Button size="sm" variant="destructive" onClick={onDiscard}>
          Descartar
        </Button>
      </span>
    </div>
  );
}

/** Centered modal for short forms. */
export function FormDialog({
  open,
  onClose,
  title,
  description,
  children,
}: FormShellProps) {
  const guard = useDiscardGuard(onClose);
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) guard.requestClose();
      }}
    >
      <DialogContent className="max-h-[90dvh] gap-5 overflow-y-auto rounded-lg sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-bold">
            {title}
          </DialogTitle>
          <DialogDescription className={description ? undefined : 'sr-only'}>
            {description ?? title}
          </DialogDescription>
        </DialogHeader>
        {guard.confirming ? (
          <DiscardBar onKeep={guard.keepEditing} onDiscard={guard.discard} />
        ) : null}
        <FormStatusProvider onDirty={guard.setDirty}>
          {children}
        </FormStatusProvider>
      </DialogContent>
    </Dialog>
  );
}

/** Wide side panel for long forms with line items. */
export function FormSheet({
  open,
  onClose,
  title,
  description,
  children,
}: FormShellProps) {
  const guard = useDiscardGuard(onClose);
  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (!next) guard.requestClose();
      }}
    >
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-3xl">
        <SheetHeader className="border-b px-6 py-5">
          <SheetTitle className="font-display text-xl font-bold">
            {title}
          </SheetTitle>
          <SheetDescription className={description ? undefined : 'sr-only'}>
            {description ?? title}
          </SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-4 p-6">
          {guard.confirming ? (
            <DiscardBar onKeep={guard.keepEditing} onDiscard={guard.discard} />
          ) : null}
          <FormStatusProvider onDirty={guard.setDirty}>
            {children}
          </FormStatusProvider>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export { useReportDirty, useReportPending } from './form-status';
