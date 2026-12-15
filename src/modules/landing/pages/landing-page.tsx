import { Link } from '@tanstack/react-router';
import {
  ArrowRight,
  BarChart3,
  Boxes,
  Building2,
  ClipboardList,
  Factory,
  Package,
  Scissors,
  ShieldCheck,
  Truck,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import { useEffect } from 'react';
import { env } from '@/shared/config/env';
import { Button } from '@/shared/ui/button';
import { LogoMark } from '@/shared/ui/logo-mark';
import { FadeIn, Stagger, StaggerItem } from '@/shared/ui/motion';
import { ThemeToggle } from '@/shared/layout/theme-toggle';

const flow = [
  {
    icon: Scissors,
    label: 'Materia prima',
    text: 'Telas, hilos y cierres con su stock.',
  },
  { icon: Factory, label: 'Producción', text: 'Órdenes con estado y consumo.' },
  {
    icon: Boxes,
    label: 'Inventario',
    text: 'Stock por modelo, talla y color.',
  },
  {
    icon: ClipboardList,
    label: 'Pedidos',
    text: 'Del cliente al comprobante.',
  },
  { icon: Truck, label: 'Entrega', text: 'Rutas y confirmación de recepción.' },
  { icon: Wallet, label: 'Finanzas', text: 'Costos, ingresos y ganancia.' },
] as const satisfies readonly {
  icon: LucideIcon;
  label: string;
  text: string;
}[];

const questions = [
  '¿Qué materia prima hay y qué falta?',
  '¿Qué se está produciendo y en qué estado?',
  '¿Cuánto tengo de cada modelo, talla y color?',
  '¿Qué pedidos faltan por entregar o cobrar?',
  '¿Cuánto costó producir y cuánto se ganó?',
] as const;

const modules = [
  {
    icon: Scissors,
    title: 'Materia prima',
    text: 'Catálogo de insumos con unidad, costo y mínimo. Entradas y salidas con alertas de material bajo.',
  },
  {
    icon: Factory,
    title: 'Producción',
    text: 'Órdenes por modelo, talla, color y cantidad. Recetas de materiales y registro de prendas defectuosas.',
  },
  {
    icon: Package,
    title: 'Catálogo e inventario',
    text: 'Modelos con variantes (talla, color y SKU), precio por variante y stock por sede.',
  },
  {
    icon: ClipboardList,
    title: 'Ventas y pedidos',
    text: 'Clientes, pedidos personalizados, descuentos, comprobante interno y cambios por talla o color.',
  },
  {
    icon: Truck,
    title: 'Distribución',
    text: 'Entregas asignadas a repartidores, seguimiento del estado y confirmación de recepción.',
  },
  {
    icon: Wallet,
    title: 'Finanzas',
    text: 'Ingresos y egresos, costos de producción, ganancia estimada y pagos pendientes.',
  },
  {
    icon: BarChart3,
    title: 'Reportes',
    text: 'Ventas por período, stock bajo mínimo, pedidos pendientes y producción por estado.',
  },
  {
    icon: Building2,
    title: 'Sedes y negocios',
    text: 'Varias sedes por negocio, con stock y movimientos separados. Una persona puede estar en varios negocios.',
  },
] as const satisfies readonly {
  icon: LucideIcon;
  title: string;
  text: string;
}[];

const roles = [
  ['Propietario', 'Ve y administra todo el negocio.'],
  ['Administración', 'Configuración, equipo, finanzas y reportes.'],
  ['Ventas', 'Clientes, pedidos y comprobantes.'],
  ['Producción', 'Órdenes, materiales y prendas terminadas.'],
  ['Distribución', 'Entregas y confirmación de recepción.'],
] as const;

const start = [
  [
    'Crea tu negocio',
    'Te registras y quedas como propietario, con tu primera sede.',
  ],
  [
    'Sigue la guía de inicio',
    'Un asistente te lleva de la primera materia prima al primer pedido.',
  ],
  ['Suma a tu equipo', 'Agrega personas con su rol, sin depender del correo.'],
] as const;

function AuthButtons({ size = 'default' }: { size?: 'default' | 'lg' }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="flare" size={size} asChild>
        <Link to="/sign-up">
          Crear mi negocio
          <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
      <Button variant="outline" size={size} asChild>
        <Link to="/sign-in" search={{} as never}>
          Iniciar sesión
        </Link>
      </Button>
    </div>
  );
}

export function LandingPage() {
  useEffect(() => {
    document.title = `${env.VITE_APP_NAME} · Gestión para confección deportiva`;
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2"
      >
        Saltar al contenido
      </a>
      <header className="stitch-b sticky top-0 z-30 bg-background/90 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <Link
            to="/"
            className="flex items-center gap-2.5 font-display text-xl font-bold"
          >
            <LogoMark className="size-8" />
            {env.VITE_APP_NAME}
          </Link>
          <nav
            aria-label="Secciones"
            className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex"
          >
            <a href="#flujo" className="hover:text-foreground">
              Flujo
            </a>
            <a href="#modulos" className="hover:text-foreground">
              Módulos
            </a>
            <a href="#equipo" className="hover:text-foreground">
              Equipo
            </a>
            <a href="#empezar" className="hover:text-foreground">
              Cómo empezar
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="outline" asChild className="hidden sm:inline-flex">
              <Link to="/sign-in" search={{} as never}>
                Iniciar sesión
              </Link>
            </Button>
            <Button variant="flare" asChild>
              <Link to="/sign-up">Registrarse</Link>
            </Button>
          </div>
        </div>
      </header>

      <main id="contenido" tabIndex={-1} className="outline-none">
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:py-24">
          <FadeIn className="flex flex-col gap-6">
            <p className="font-mono text-xs font-semibold tracking-widest text-primary uppercase">
              Confección deportiva · control operativo
            </p>
            <h1 className="font-display text-5xl leading-[1.02] font-bold tracking-tight text-balance sm:text-6xl">
              Del rollo de tela a la puerta del cliente.
            </h1>
            <p className="max-w-xl text-lg text-muted-foreground text-pretty">
              {env.VITE_APP_NAME} reemplaza libretas y hojas de cálculo por un
              solo lugar donde ves la materia prima, la producción, el
              inventario, los pedidos, las entregas y las finanzas de tu
              negocio.
            </p>
            <AuthButtons size="lg" />
          </FadeIn>

          <FadeIn
            delay={0.1}
            aria-hidden="true"
            className="weave rounded-lg border bg-card p-6 shadow-[6px_6px_0_0_var(--ink-shadow)]"
          >
            <p className="mb-4 font-mono text-xs text-muted-foreground">
              Hoy, en segundos
            </p>
            <ul className="flex flex-col gap-3">
              {questions.map((question, index) => (
                <li
                  key={question}
                  className="flex items-start gap-3 rounded-md border bg-background px-4 py-3 text-sm font-medium"
                >
                  <span className="font-mono text-xs text-flare">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {question}
                </li>
              ))}
            </ul>
          </FadeIn>
        </section>

        <section
          id="flujo"
          aria-labelledby="flujo-titulo"
          className="bg-sidebar py-16 text-sidebar-foreground"
        >
          <div className="mx-auto max-w-6xl px-5">
            <h2
              id="flujo-titulo"
              className="max-w-2xl font-display text-3xl font-bold tracking-tight text-balance text-sidebar-accent-foreground sm:text-4xl"
            >
              Un solo flujo, de punta a punta.
            </h2>
            <p className="mt-3 max-w-2xl text-sidebar-foreground">
              Cada paso alimenta al siguiente: lo que compras se produce, lo que
              produces se vende y lo que vendes se entrega.
            </p>
            <Stagger className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {flow.map((step, index) => (
                <StaggerItem
                  key={step.label}
                  className="rounded-lg border border-sidebar-border p-5"
                >
                  <div className="flex items-center justify-between">
                    <step.icon
                      aria-hidden="true"
                      className="size-6 text-sidebar-primary"
                    />
                    <span className="font-mono text-xs text-sidebar-primary">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-sidebar-accent-foreground">
                    {step.label}
                  </h3>
                  <p className="mt-1 text-sm">{step.text}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        <section
          id="modulos"
          aria-labelledby="modulos-titulo"
          className="mx-auto max-w-6xl px-5 py-20"
        >
          <h2
            id="modulos-titulo"
            className="max-w-2xl font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl"
          >
            Todo lo que tu taller necesita, sin lo que no.
          </h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {modules.map((module) => (
              <li
                key={module.title}
                className="ink-hover flex flex-col gap-3 rounded-lg border bg-card p-5"
              >
                <module.icon
                  aria-hidden="true"
                  className="size-6 text-primary"
                />
                <h3 className="font-display text-lg font-bold">
                  {module.title}
                </h3>
                <p className="text-sm text-muted-foreground">{module.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section
          id="equipo"
          aria-labelledby="equipo-titulo"
          className="stitch-b border-t bg-card py-20"
        >
          <div className="mx-auto grid max-w-6xl gap-12 px-5 lg:grid-cols-2">
            <div className="flex flex-col gap-4">
              <Users aria-hidden="true" className="size-7 text-primary" />
              <h2
                id="equipo-titulo"
                className="font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl"
              >
                Cada persona ve lo suyo.
              </h2>
              <p className="text-muted-foreground">
                Los permisos se asignan por rol dentro de cada negocio. Los
                datos de un negocio nunca se mezclan con los de otro, y el stock
                se separa además por sede.
              </p>
              <p className="flex items-center gap-2 text-sm font-medium">
                <ShieldCheck
                  aria-hidden="true"
                  className="size-5 text-success"
                />
                Datos aislados por negocio
              </p>
            </div>
            <dl className="flex flex-col divide-y rounded-lg border bg-background">
              {roles.map(([role, text]) => (
                <div
                  key={role}
                  className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-5 py-4"
                >
                  <dt className="font-display font-bold">{role}</dt>
                  <dd className="text-sm text-muted-foreground">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section
          id="empezar"
          aria-labelledby="empezar-titulo"
          className="mx-auto max-w-6xl px-5 py-20"
        >
          <h2
            id="empezar-titulo"
            className="font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl"
          >
            Empieza en tres pasos.
          </h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {start.map(([title, text], index) => (
              <li key={title} className="flex flex-col gap-2">
                <span className="font-display text-5xl font-bold text-flare">
                  {index + 1}
                </span>
                <h3 className="font-display text-xl font-bold">{title}</h3>
                <p className="text-sm text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="weave bg-primary py-16 text-primary-foreground">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-5 md:flex-row md:items-center md:justify-between">
            <h2 className="max-w-xl font-display text-3xl font-bold tracking-tight text-balance">
              Ordena tu taller hoy.
            </h2>
            <div className="flex flex-wrap gap-3">
              <Button variant="flare" size="lg" asChild>
                <Link to="/sign-up">
                  Crear mi negocio
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button
                variant="outline"
                size="lg"
                asChild
                className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
              >
                <Link to="/sign-in" search={{} as never}>
                  Iniciar sesión
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 text-sm text-muted-foreground">
          <p className="flex items-center gap-2 font-display font-bold text-foreground">
            <LogoMark className="size-6" />
            {env.VITE_APP_NAME}
          </p>
          <p>
            Confección deportiva · materia prima, producción, ventas y entregas.
          </p>
        </div>
      </footer>
    </div>
  );
}
