import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from '@tanstack/react-router';
import { ArrowLeft, MapPin } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { describeError } from '@/shared/api/error-message';
import { canAccess } from '@/shared/auth/can';
import { useSession } from '@/shared/auth/session-context';
import { omitEmpty } from '@/shared/forms/fields';
import { formatDateTime } from '@/shared/lib/dates';
import { deliveryStatusLabels } from '@/shared/lib/labels';
import { PageHeader } from '@/shared/layout/page-header';
import { Alert } from '@/shared/ui/alert';
import { googleMapsUrl, openStreetMapUrl } from '@/shared/lib/maps';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { ListState } from '@/shared/ui/list-state';
import { deliveryStatusTone, StatusBadge } from '@/shared/ui/status-badge';
import { TextField } from '@/shared/ui/text-field';
import {
  useCancelDelivery,
  useConfirmDelivery,
  useDispatchDelivery,
  useFailDelivery,
} from '../api/mutations';
import { deliveryQueryOptions } from '../api/queries';
import { DeliveryForm } from '../components/delivery-form';
import {
  failFormSchema,
  receptionFormSchema,
  type FailFormValues,
  type ReceptionFormValues,
} from '../forms/delivery.schema';
import { RequiredFields } from '@/shared/forms/required-fields';

type Panel = 'edit' | 'confirm' | 'fail' | 'cancel' | undefined;

function ReceptionPanel({ id, onDone }: { id: string; onDone: () => void }) {
  const confirm = useConfirmDelivery();
  const [error, setError] = useState<string | undefined>();
  const form = useForm<ReceptionFormValues>({
    resolver: zodResolver(receptionFormSchema),
    defaultValues: { receivedBy: '', note: '' },
  });
  const errors = form.formState.errors;
  const submit = form.handleSubmit(async (values) => {
    setError(undefined);
    try {
      await confirm.mutateAsync({
        id,
        reception: {
          receivedBy: values.receivedBy,
          ...(omitEmpty(values.note) ? { note: values.note.trim() } : {}),
        },
      });
      onDone();
    } catch (cause) {
      setError(
        describeError(cause, {
          409: 'La entrega debe estar en camino para confirmarla.',
        }),
      );
    }
  });
  return (
    <Card className="p-6">
      <h2 className="mb-4 font-display text-[17px] font-bold">
        Confirmar recepción
      </h2>
      <RequiredFields schema={receptionFormSchema}>
        <form
          onSubmit={submit}
          noValidate
          className="grid gap-4 md:grid-cols-2"
        >
          <TextField
            label="Recibido por"
            error={errors.receivedBy?.message}
            {...form.register('receivedBy')}
          />
          <TextField
            label="Nota (opcional)"
            error={errors.note?.message}
            {...form.register('note')}
          />
          {error ? (
            <div className="md:col-span-2">
              <Alert tone="error">{error}</Alert>
            </div>
          ) : null}
          <div className="flex gap-2 md:col-span-2">
            <Button type="submit" disabled={confirm.isPending}>
              Confirmar entrega
            </Button>
            <Button type="button" variant="outline" onClick={onDone}>
              Cancelar
            </Button>
          </div>
        </form>
      </RequiredFields>
    </Card>
  );
}

function FailPanel({ id, onDone }: { id: string; onDone: () => void }) {
  const fail = useFailDelivery();
  const [error, setError] = useState<string | undefined>();
  const form = useForm<FailFormValues>({
    resolver: zodResolver(failFormSchema),
    defaultValues: { reason: '' },
  });
  const submit = form.handleSubmit(async (values) => {
    setError(undefined);
    try {
      await fail.mutateAsync({ id, failure: { reason: values.reason } });
      onDone();
    } catch (cause) {
      setError(describeError(cause));
    }
  });
  return (
    <Card className="p-6">
      <h2 className="mb-4 font-display text-[17px] font-bold">
        Marcar como fallida
      </h2>
      <RequiredFields schema={failFormSchema}>
        <form
          onSubmit={submit}
          noValidate
          className="flex max-w-xl flex-col gap-4"
        >
          <TextField
            label="Motivo"
            error={form.formState.errors.reason?.message}
            {...form.register('reason')}
          />
          {error ? <Alert tone="error">{error}</Alert> : null}
          <div className="flex gap-2">
            <Button
              type="submit"
              variant="destructive"
              disabled={fail.isPending}
            >
              Marcar fallida
            </Button>
            <Button type="button" variant="outline" onClick={onDone}>
              Cancelar
            </Button>
          </div>
        </form>
      </RequiredFields>
    </Card>
  );
}

export function DeliveryDetailPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const { user } = useSession();
  const canManage = canAccess(user, ['admin', 'sales']);
  const canOperate = canAccess(user, ['admin', 'sales', 'delivery']);
  const canAuthorize = canAccess(user, ['admin']);
  const delivery = useQuery(deliveryQueryOptions(id));
  const dispatch = useDispatchDelivery();
  const cancel = useCancelDelivery();
  const [panel, setPanel] = useState<Panel>();
  const [error, setError] = useState<string | undefined>();

  async function run(
    action: () => Promise<unknown>,
    byStatus: Record<number, string> = {},
  ) {
    setError(undefined);
    try {
      await action();
    } catch (cause) {
      setError(describeError(cause, byStatus));
    } finally {
      setPanel(undefined);
    }
  }

  const data = delivery.data;
  const open = data?.status === 'pending' || data?.status === 'assigned';

  return (
    <section className="flex flex-col gap-6">
      <Link
        to="/deliveries"
        search={{ page: 1 } as never}
        className="flex items-center gap-1 text-sm text-primary hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Entregas
      </Link>
      <ListState
        isPending={delivery.isPending}
        error={delivery.error}
        isEmpty={false}
        emptyText=""
      >
        {data ? (
          <>
            <PageHeader
              title={`Entrega del pedido #${data.orderNumber}`}
              description={`${data.customerName ?? 'Sin cliente'} · ${data.branchName}`}
              actions={
                <Button variant="outline" asChild>
                  <Link to="/orders/$id" params={{ id: data.orderId }}>
                    Ver pedido
                  </Link>
                </Button>
              }
            />
            <StatusBadge
              label={deliveryStatusLabels[data.status]}
              tone={deliveryStatusTone[data.status]}
            />
            {error ? <Alert tone="error">{error}</Alert> : null}

            {canOperate && panel === undefined ? (
              <div className="flex flex-wrap gap-2">
                {data.status === 'assigned' ? (
                  <>
                    <Button
                      disabled={dispatch.isPending}
                      onClick={() =>
                        void run(
                          () => dispatch.mutateAsync({ id, authorized: false }),
                          {
                            409: 'El pedido tiene saldo pendiente: solo administración puede despachar con saldo.',
                          },
                        )
                      }
                    >
                      Despachar
                    </Button>
                    {canAuthorize ? (
                      <Button
                        variant="outline"
                        disabled={dispatch.isPending}
                        onClick={() =>
                          void run(() =>
                            dispatch.mutateAsync({ id, authorized: true }),
                          )
                        }
                      >
                        Despachar con saldo autorizado
                      </Button>
                    ) : null}
                  </>
                ) : null}
                {data.status === 'in_transit' ? (
                  <>
                    <Button onClick={() => setPanel('confirm')}>
                      Confirmar recepción
                    </Button>
                    <Button variant="outline" onClick={() => setPanel('fail')}>
                      Marcar fallida
                    </Button>
                  </>
                ) : null}
                {canManage && open ? (
                  <Button variant="outline" onClick={() => setPanel('edit')}>
                    Editar / asignar
                  </Button>
                ) : null}
                {canManage && (open || data.status === 'in_transit') ? (
                  <Button variant="outline" onClick={() => setPanel('cancel')}>
                    Cancelar entrega
                  </Button>
                ) : null}
              </div>
            ) : null}
            {panel === 'cancel' ? (
              <div className="flex items-center gap-2 text-sm">
                ¿Cancelar la entrega?
                <Button
                  variant="destructive"
                  disabled={cancel.isPending}
                  onClick={() => void run(() => cancel.mutateAsync(id))}
                >
                  Sí, cancelar
                </Button>
                <Button variant="outline" onClick={() => setPanel(undefined)}>
                  No
                </Button>
              </div>
            ) : null}
            {panel === 'edit' ? (
              <DeliveryForm
                delivery={data}
                onDone={() => setPanel(undefined)}
                onCancel={() => setPanel(undefined)}
              />
            ) : null}
            {panel === 'confirm' ? (
              <ReceptionPanel id={id} onDone={() => setPanel(undefined)} />
            ) : null}
            {panel === 'fail' ? (
              <FailPanel id={id} onDone={() => setPanel(undefined)} />
            ) : null}

            <Card>
              <CardHeader>
                <CardTitle>Detalle</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="grid gap-3 text-sm md:grid-cols-2">
                  <div>
                    <dt className="text-muted-foreground">Repartidor</dt>
                    <dd>{data.courierEmail ?? 'Sin asignar'}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Ruta</dt>
                    <dd>{data.route ?? '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Dirección</dt>
                    <dd>
                      {data.address ?? '—'}
                      {data.address ? (
                        <span className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                          <a
                            href={googleMapsUrl(data.address)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-primary hover:underline"
                          >
                            <MapPin aria-hidden="true" className="size-3.5" />
                            Abrir en Google Maps
                            <span className="sr-only">
                              (se abre en otra pestaña)
                            </span>
                          </a>
                          <a
                            href={openStreetMapUrl(data.address)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline"
                          >
                            OpenStreetMap
                            <span className="sr-only">
                              (se abre en otra pestaña)
                            </span>
                          </a>
                        </span>
                      ) : null}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Programada</dt>
                    <dd>
                      {data.scheduledFor
                        ? formatDateTime(data.scheduledFor)
                        : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Despachada</dt>
                    <dd>
                      {data.dispatchedAt
                        ? formatDateTime(data.dispatchedAt)
                        : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Recibida</dt>
                    <dd>
                      {data.receivedAt
                        ? `${formatDateTime(data.receivedAt)} · ${data.receivedBy ?? ''}`
                        : '—'}
                    </dd>
                  </div>
                  {data.receptionNote ? (
                    <div className="md:col-span-2">
                      <dt className="text-muted-foreground">
                        Nota de recepción
                      </dt>
                      <dd>{data.receptionNote}</dd>
                    </div>
                  ) : null}
                  {data.failureReason ? (
                    <div className="md:col-span-2">
                      <dt className="text-muted-foreground">Motivo de falla</dt>
                      <dd>{data.failureReason}</dd>
                    </div>
                  ) : null}
                </dl>
              </CardContent>
            </Card>
          </>
        ) : null}
      </ListState>
    </section>
  );
}
