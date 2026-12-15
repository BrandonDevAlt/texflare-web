import { zodResolver } from '@hookform/resolvers/zod';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { describeError } from '@/shared/api/error-message';
import { expenseCategories } from '@/shared/api/entities';
import { applyServerErrors } from '@/shared/forms/apply-server-errors';
import { parseToCents } from '@/shared/forms/numbers';
import { formatDateTime } from '@/shared/lib/dates';
import { expenseCategoryLabels } from '@/shared/lib/labels';
import { formatCents } from '@/shared/lib/money';
import { PageHeader } from '@/shared/layout/page-header';
import { BranchSelect, useBranchLabels } from '@/shared/pickers/pickers';
import { useListSearch } from '@/shared/router/use-list-search';
import { Alert } from '@/shared/ui/alert';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { FormDialog, useReportDirty } from '@/shared/ui/form-shell';
import { Card } from '@/shared/ui/card';
import { ListState } from '@/shared/ui/list-state';
import { Pagination } from '@/shared/ui/pagination';
import { SelectField } from '@/shared/ui/select-field';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table';
import { TextField } from '@/shared/ui/text-field';
import { useCreateExpense, useVoidExpense } from '../api/mutations';
import { expensesQueryOptions } from '../api/queries';
import {
  expenseFormSchema,
  type ExpenseFormValues,
} from '../expense-form.schema';
import { expensesSearchSchema } from '../search';
import { RequiredFields } from '@/shared/forms/required-fields';

function ExpenseForm({ onDone }: { onDone: () => void }) {
  const create = useCreateExpense();
  const [error, setError] = useState<string | undefined>();
  const form = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseFormSchema),
    defaultValues: {
      category: 'other',
      description: '',
      amount: '',
      occurredAt: '',
      branchId: '',
    },
  });
  const errors = form.formState.errors;
  useReportDirty(form.formState.isDirty);

  const submit = form.handleSubmit(async (values) => {
    setError(undefined);
    const amountCents = parseToCents(values.amount);
    if (amountCents === undefined || amountCents <= 0) {
      form.setError('amount', { message: 'Importe inválido (ej. 120.50)' });
      return;
    }
    try {
      await create.mutateAsync({
        category: values.category,
        description: values.description,
        amountCents,
        ...(values.occurredAt
          ? {
              occurredAt: new Date(
                `${values.occurredAt}T12:00:00`,
              ).toISOString(),
            }
          : {}),
        ...(values.branchId ? { branchId: values.branchId } : {}),
      });
      onDone();
    } catch (cause) {
      if (!applyServerErrors(cause, ['description'], form.setError)) {
        setError(describeError(cause));
      }
    }
  });

  return (
    <RequiredFields schema={expenseFormSchema}>
      <form onSubmit={submit} noValidate className="grid gap-4 md:grid-cols-2">
        <SelectField
          label="Categoría"
          options={expenseCategories.map((value) => ({
            value,
            label: expenseCategoryLabels[value],
          }))}
          {...form.register('category')}
        />
        <TextField
          label="Importe (USD)"
          inputMode="decimal"
          error={errors.amount?.message}
          {...form.register('amount')}
        />
        <TextField
          label="Descripción"
          error={errors.description?.message}
          {...form.register('description')}
        />
        <TextField
          label="Fecha (opcional)"
          type="date"
          {...form.register('occurredAt')}
        />
        <BranchSelect
          label="Sede (opcional)"
          placeholder="Todo el negocio"
          {...form.register('branchId')}
        />
        {error ? (
          <div className="md:col-span-2">
            <Alert tone="error">{error}</Alert>
          </div>
        ) : null}
        <div className="flex justify-end gap-2 md:col-span-2">
          <Button type="button" variant="outline" onClick={onDone}>
            Cancelar
          </Button>
          <Button type="submit" disabled={create.isPending}>
            Guardar gasto
          </Button>
        </div>
      </form>
    </RequiredFields>
  );
}

export function ExpensesPage() {
  const { search, setSearch } = useListSearch(expensesSearchSchema);
  const [creating, setCreating] = useState(false);
  const [voiding, setVoiding] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();
  const voidExpense = useVoidExpense();
  const branchLabel = useBranchLabels();
  const expenses = useQuery({
    ...expensesQueryOptions({
      page: search.page,
      pageSize: 20,
      ...(search.category ? { category: search.category } : {}),
      ...(search.from
        ? { from: new Date(`${search.from}T00:00:00`).toISOString() }
        : {}),
      ...(search.to
        ? { to: new Date(`${search.to}T23:59:59.999`).toISOString() }
        : {}),
      ...(search.includeVoided ? { includeVoided: 'true' as const } : {}),
    }),
    placeholderData: keepPreviousData,
  });

  async function confirmVoid(id: string) {
    setError(undefined);
    try {
      await voidExpense.mutateAsync(id);
    } catch (cause) {
      setError(describeError(cause));
    } finally {
      setVoiding(undefined);
    }
  }

  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        title="Gastos"
        description="Egresos del negocio. Un gasto anulado no se borra: deja de contar en los reportes."
        actions={
          <Button variant="flare" onClick={() => setCreating(true)}>
            <Plus aria-hidden="true" />
            Nuevo gasto
          </Button>
        }
      />
      <FormDialog
        open={creating}
        onClose={() => setCreating(false)}
        title="Nuevo gasto"
      >
        <ExpenseForm onDone={() => setCreating(false)} />
      </FormDialog>
      {error ? <Alert tone="error">{error}</Alert> : null}
      <div className="grid gap-4 md:grid-cols-4">
        <SelectField
          label="Categoría"
          placeholder="Todas"
          value={search.category ?? ''}
          onChange={(event) =>
            setSearch({
              category:
                event.target.value === ''
                  ? undefined
                  : (event.target.value as (typeof expenseCategories)[number]),
            })
          }
          options={expenseCategories.map((value) => ({
            value,
            label: expenseCategoryLabels[value],
          }))}
        />
        <TextField
          label="Desde"
          type="date"
          value={search.from ?? ''}
          onChange={(event) =>
            setSearch({ from: event.target.value || undefined })
          }
        />
        <TextField
          label="Hasta"
          type="date"
          value={search.to ?? ''}
          onChange={(event) =>
            setSearch({ to: event.target.value || undefined })
          }
        />
        <label className="flex items-end gap-2 pb-3 text-sm">
          <input
            type="checkbox"
            className="size-4"
            checked={search.includeVoided ?? false}
            onChange={(event) =>
              setSearch({
                includeVoided: event.target.checked ? true : undefined,
              })
            }
          />
          Incluir anulados
        </label>
      </div>
      <ListState
        isPending={expenses.isPending}
        error={expenses.error}
        isEmpty={expenses.data?.data.length === 0}
        emptyText="No hay gastos con ese filtro."
      >
        {expenses.data ? (
          <>
            <Card className="overflow-hidden">
              <Table>
                <caption className="sr-only">Gastos</caption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Fecha</TableHead>
                    <TableHead>Categoría</TableHead>
                    <TableHead>Descripción</TableHead>
                    <TableHead>Sede</TableHead>
                    <TableHead className="text-right">Importe</TableHead>
                    <TableHead>
                      <span className="sr-only">Acciones</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expenses.data.data.map((expense) => (
                    <TableRow
                      key={expense.id}
                      className={expense.voidedAt ? 'opacity-60' : undefined}
                    >
                      <TableCell className="whitespace-nowrap">
                        {formatDateTime(expense.occurredAt)}
                      </TableCell>
                      <TableCell>
                        {expenseCategoryLabels[expense.category]}
                      </TableCell>
                      <TableCell>
                        {expense.description}{' '}
                        {expense.voidedAt ? (
                          <Badge tone="neutral">Anulado</Badge>
                        ) : null}
                      </TableCell>
                      <TableCell>
                        {expense.branchId
                          ? branchLabel(expense.branchId)
                          : 'Todo el negocio'}
                      </TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">
                        {formatCents(expense.amountCents)}
                      </TableCell>
                      <TableCell className="text-right">
                        {expense.voidedAt ? null : voiding === expense.id ? (
                          <span className="flex items-center justify-end gap-2 text-sm">
                            ¿Anular?
                            <Button
                              size="sm"
                              variant="destructive"
                              disabled={voidExpense.isPending}
                              onClick={() => void confirmVoid(expense.id)}
                            >
                              Sí
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setVoiding(undefined)}
                            >
                              No
                            </Button>
                          </span>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setVoiding(expense.id)}
                          >
                            Anular
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
            <Pagination
              meta={expenses.data.meta}
              onPageChange={(page) => setSearch({ page })}
            />
          </>
        ) : null}
      </ListState>
    </section>
  );
}
