import { useNavigate } from '@tanstack/react-router';
import { Circle, Plus, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { canAccess } from '../auth/can';
import { useSession } from '../auth/session-context';
import type { NavItem } from '../router/app-module';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '../ui/command';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '../ui/dialog';
import { quickActions } from './quick-actions';

export function CommandPalette({ items }: { items: readonly NavItem[] }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { user } = useSession();
  const actions = quickActions.filter((action) =>
    canAccess(user, action.roles),
  );

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  function go(to: string, search?: Record<string, unknown>) {
    setOpen(false);
    void navigate({
      to,
      ...(search ? { search: search as never } : {}),
    } as never);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Buscar o ir a… (Ctrl+K)"
        className="flex h-11 items-center gap-2 rounded-md border bg-card px-3 text-sm text-muted-foreground transition-colors hover:bg-accent sm:min-w-56"
      >
        <Search aria-hidden="true" className="size-4" />
        <span className="hidden flex-1 text-left sm:inline">
          Buscar o ir a…
        </span>
        <kbd className="hidden rounded border bg-muted px-1.5 text-[11px] font-medium sm:inline">
          Ctrl K
        </kbd>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          showCloseButton={false}
          className="top-[20%] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-lg"
        >
          <DialogTitle className="sr-only">
            Buscar o ir a una pantalla
          </DialogTitle>
          <DialogDescription className="sr-only">
            Escribe para saltar a una pantalla o crear un registro.
          </DialogDescription>
          <Command>
            <CommandInput placeholder="Ir a una pantalla o crear…" />
            <CommandList>
              <CommandEmpty>Sin resultados.</CommandEmpty>
              <CommandGroup heading="Ir a">
                {items.map((item) => {
                  const Icon = item.icon ?? Circle;
                  return (
                    <CommandItem
                      key={item.to}
                      value={`ir ${item.label}`}
                      onSelect={() =>
                        go(item.to, item.to === '/' ? undefined : { page: 1 })
                      }
                    >
                      <Icon aria-hidden="true" />
                      {item.label}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
              {actions.length > 0 ? (
                <CommandGroup heading="Crear">
                  {actions.map((action) => (
                    <CommandItem
                      key={action.label}
                      value={action.label}
                      onSelect={() => go(action.to, {})}
                    >
                      <Plus aria-hidden="true" />
                      {action.label}
                    </CommandItem>
                  ))}
                </CommandGroup>
              ) : null}
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
}
