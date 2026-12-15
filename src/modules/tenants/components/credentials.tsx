import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';

/** One-time temporary password the admin hands over; it is never shown again. */
export function Credentials({
  email,
  password,
  headline,
  onDone,
}: {
  email: string;
  password: string;
  headline?: string;
  onDone: () => void;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(password);
    setCopied(true);
  }

  return (
    <div className="flex flex-col gap-4">
      <Alert tone="success">{headline ?? `${email} ya puede entrar.`}</Alert>
      <p className="text-sm">
        Entrégale esta contraseña temporal en persona o por un canal privado.{' '}
        <strong>No se vuelve a mostrar.</strong> Al entrar, podrá cambiarla
        desde el menú de su cuenta.
      </p>
      <div className="flex items-center gap-2 rounded-md border bg-muted px-3 py-2">
        <output
          aria-label="Contraseña temporal"
          className="flex-1 font-mono text-base break-all select-all"
        >
          {password}
        </output>
        <Button type="button" variant="outline" onClick={() => void copy()}>
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {copied ? 'Copiada' : 'Copiar'}
        </Button>
      </div>
      <div className="flex justify-end">
        <Button type="button" onClick={onDone}>
          Listo
        </Button>
      </div>
    </div>
  );
}
