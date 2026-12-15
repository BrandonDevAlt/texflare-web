import { Toaster as SonnerToaster, type ToasterProps } from 'sonner';
import { useTheme } from '../theme/theme-provider';

/** Toasts styled with the design tokens (no raw colors). */
export function Toaster(props: ToasterProps) {
  const { theme } = useTheme();
  return (
    <SonnerToaster
      theme={theme}
      position="bottom-right"
      toastOptions={{
        classNames: {
          toast:
            '!rounded-lg !border !border-border !bg-card !text-card-foreground !font-sans',
          description: '!text-muted-foreground',
        },
      }}
      {...props}
    />
  );
}

export { toast } from 'sonner';
