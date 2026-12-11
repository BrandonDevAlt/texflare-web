import { Link } from '@tanstack/react-router';

const links = [
  { to: '/reports/sales', label: 'Ventas' },
  { to: '/reports/profit', label: 'Ganancia' },
  { to: '/reports/inventory', label: 'Inventario' },
  { to: '/reports/operations', label: 'Operación' },
] as const;

export function ReportNav() {
  return (
    <nav
      aria-label="Reportes"
      className="flex flex-wrap gap-1 rounded-[10px] bg-muted p-1"
    >
      {links.map((link) => (
        <Link
          key={link.to}
          to={link.to}
          search={{} as never}
          className="rounded-lg px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground data-[status=active]:bg-card data-[status=active]:text-foreground data-[status=active]:shadow-sm"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
