import { createContext, useContext, useEffect, type ReactNode } from 'react';

interface FormStatus {
  setDirty: (dirty: boolean) => void;
  setPending: (pending: boolean) => void;
}

const noop = () => undefined;
const FormStatusContext = createContext<FormStatus>({
  setDirty: noop,
  setPending: noop,
});

/**
 * A container (modal, side panel or record page) owns the Save/Discard
 * controls; the form inside reports its state through this provider.
 */
export function FormStatusProvider({
  onDirty,
  onPending,
  children,
}: {
  onDirty?: (dirty: boolean) => void;
  onPending?: (pending: boolean) => void;
  children: ReactNode;
}) {
  return (
    <FormStatusContext.Provider
      value={{ setDirty: onDirty ?? noop, setPending: onPending ?? noop }}
    >
      {children}
    </FormStatusContext.Provider>
  );
}

/** A form calls this so leaving with unsaved changes asks first. */
export function useReportDirty(isDirty: boolean) {
  const { setDirty } = useContext(FormStatusContext);
  useEffect(() => {
    setDirty(isDirty);
    return () => setDirty(false);
  }, [isDirty, setDirty]);
}

/** A form calls this while its request is in flight (disables Save). */
export function useReportPending(isPending: boolean) {
  const { setPending } = useContext(FormStatusContext);
  useEffect(() => {
    setPending(isPending);
    return () => setPending(false);
  }, [isPending, setPending]);
}
