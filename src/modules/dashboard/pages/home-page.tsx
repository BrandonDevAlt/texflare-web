import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Factory, Plus, TrendingUp, TriangleAlert, Truck } from 'lucide-react';
import { useState } from 'react';
import { canAccess } from '@/shared/auth/can';
import { useSession } from '@/shared/auth/session-context';
import type { TenantRole } from '@/shared/auth/session.schema';
import { PageHeader } from '@/shared/layout/page-header';
import { SetupBanner } from '@/shared/onboarding/setup-banner';
import { formatCents, formatLongDate } from '@/shared/lib/format';
import { Button } from '@/shared/ui/button';
import { Stagger, StaggerItem } from '@/shared/ui/motion';
import { dashboardQueries } from '../api/queries';
import {
  ChartCardSkeleton,
  ListCardSkeleton,
  PipelineSkeleton,
} from '../components/dashboard-skeleton';
import { ActiveDeliveries } from '../components/active-deliveries';
import { KpiCard } from '../components/kpi-card';
import { MaterialAlerts } from '../components/material-alerts';
import { ProductionPipeline } from '../components/production-pipeline';
import { RecentOrders } from '../components/recent-orders';
import { SalesTrend } from '../components/sales-trend';

const formatCount = (current: number) => String(Math.round(current));
const formatAnimatedCents = (current: number) =>
  formatCents(Math.round(current));

/** Which roles see each block (docs/frontend/diseno.md §12). The owner always passes. */
const access = {
  production: ['admin', 'production'],
  dispatch: ['admin', 'sales', 'delivery'],
  finance: ['admin'],
  orders: ['admin', 'production', 'sales'],
} as const satisfies Record<string, readonly TenantRole[]>;

export function HomePage() {
  const { user } = useSession();
  const [today] = useState(() => new Date());
  const can = (key: keyof typeof access) => canAccess(user, access[key]);
  const showOperations = can('production') || can('dispatch');

  // The UI only hides blocks; each query is also skipped for roles that cannot see it.
  const operations = useQuery({
    ...dashboardQueries.operations(),
    enabled: showOperations,
  });
  const alerts = useQuery({
    ...dashboardQueries.materialAlerts(),
    enabled: can('production'),
  });
  const orders = useQuery({
    ...dashboardQueries.recentOrders(),
    enabled: can('orders'),
  });
  const deliveries = useQuery({
    ...dashboardQueries.activeDeliveries(),
    enabled: can('dispatch'),
  });
  const profit = useQuery({
    ...dashboardQueries.monthProfit(),
    enabled: can('finance'),
  });
  const sales = useQuery({
    ...dashboardQueries.salesTrend(),
    enabled: can('finance'),
  });

  if (!user) {
    return null;
  }
  const tenant = user.memberships.find(
    (m) => m.tenantId === user.activeTenantId,
  );
  const production = operations.data?.production;
  const active = production ? production.planned + production.in_progress : 0;
  const dash = '—';

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={`${formatLongDate(today)} · ${tenant?.tenantName ?? 'Sin negocio activo'}`}
        title="Panel de Control Operativo"
        description="Confección deportiva, materia prima y despachos en un solo vistazo."
        actions={
          can('orders') ? (
            <Button variant="flare" asChild>
              <Link to="/orders/new" search={{} as never}>
                <Plus aria-hidden="true" />
                Nuevo pedido
              </Link>
            </Button>
          ) : null
        }
      />

      <SetupBanner />

      <Stagger
        aria-label="Indicadores"
        className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4"
      >
        {can('production') ? (
          <StaggerItem>
            <KpiCard
              label="Órdenes en producción"
              loading={operations.isLoading}
              value={production ? String(active) : dash}
              {...(production
                ? { animated: { value: active, format: formatCount } }
                : {})}
              icon={Factory}
            >
              <span>
                {production
                  ? `${production.planned} planificadas · ${production.in_progress} en curso`
                  : 'Planificadas y en curso'}
              </span>
            </KpiCard>
          </StaggerItem>
        ) : null}
        {can('production') ? (
          <StaggerItem>
            <KpiCard
              label="Insumos bajo mínimo"
              loading={alerts.isLoading}
              value={alerts.data ? String(alerts.data.meta.total) : dash}
              {...(alerts.data
                ? {
                    animated: {
                      value: alerts.data.meta.total,
                      format: formatCount,
                    },
                  }
                : {})}
              icon={TriangleAlert}
              iconClassName="bg-warning-soft text-warning-soft-fg"
            >
              <span>Materia prima por reabastecer</span>
            </KpiCard>
          </StaggerItem>
        ) : null}
        {can('dispatch') ? (
          <StaggerItem>
            <KpiCard
              label="Pedidos por despachar"
              loading={operations.isLoading}
              value={
                operations.data
                  ? String(
                      operations.data.pendingPayments.confirmedWithoutDelivery,
                    )
                  : dash
              }
              icon={Truck}
              iconClassName="bg-info-soft text-info-soft-fg"
            >
              <span>Confirmados sin entrega</span>
            </KpiCard>
          </StaggerItem>
        ) : null}
        {can('finance') ? (
          <StaggerItem>
            <KpiCard
              featured
              label="Ganancia estimada del mes"
              loading={profit.isLoading}
              value={profit.data ? formatCents(profit.data.profitCents) : dash}
              {...(profit.data
                ? {
                    animated: {
                      value: profit.data.profitCents,
                      format: formatAnimatedCents,
                    },
                  }
                : {})}
              icon={TrendingUp}
            >
              <span>Ingresos menos gastos y materia prima</span>
            </KpiCard>
          </StaggerItem>
        ) : null}
      </Stagger>

      {can('production') ? (
        production ? (
          <ProductionPipeline production={production} />
        ) : operations.isLoading ? (
          <PipelineSkeleton />
        ) : null
      ) : null}

      {can('orders') || can('production') ? (
        <section className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-3">
          {can('orders') ? (
            <div
              className={can('production') ? 'xl:col-span-2' : 'xl:col-span-3'}
            >
              {orders.isLoading ? (
                <ListCardSkeleton label="pedidos recientes" rows={5} />
              ) : (
                <RecentOrders orders={orders.data?.data ?? []} />
              )}
            </div>
          ) : null}
          {can('production') ? (
            <div className={can('orders') ? 'xl:col-span-1' : 'xl:col-span-3'}>
              {alerts.isLoading ? (
                <ListCardSkeleton
                  label="alertas de materia prima"
                  rows={4}
                  rowClassName="h-14"
                />
              ) : (
                <MaterialAlerts items={alerts.data?.data ?? []} />
              )}
            </div>
          ) : null}
        </section>
      ) : null}

      {can('dispatch') || can('finance') ? (
        <section className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-5">
          {can('dispatch') ? (
            <div className={can('finance') ? 'xl:col-span-2' : 'xl:col-span-5'}>
              {deliveries.isLoading ? (
                <ListCardSkeleton
                  label="entregas activas"
                  rows={4}
                  rowClassName="h-12"
                />
              ) : (
                <ActiveDeliveries deliveries={deliveries.data?.data ?? []} />
              )}
            </div>
          ) : null}
          {can('finance') && (sales.data || sales.isLoading) ? (
            <div
              className={can('dispatch') ? 'xl:col-span-3' : 'xl:col-span-5'}
            >
              {sales.data ? (
                <SalesTrend report={sales.data} />
              ) : (
                <ChartCardSkeleton label="ventas de los últimos 30 días" />
              )}
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
