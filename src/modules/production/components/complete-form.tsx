import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { describeError } from '@/shared/api/error-message';
import type { ProductionDetail } from '@/shared/api/entities';
import { parseCount } from '@/shared/forms/numbers';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { TextField } from '@/shared/ui/text-field';
import { useCompleteProduction } from '../api/mutations';
import {
  completeFormSchema,
  type CompleteFormValues,
} from '../forms/production.schema';
import { RequiredFields } from '@/shared/forms/required-fields';

/** Reports what was produced and what came out defective, per item. */
export function CompleteForm({
  order,
  onDone,
}: {
  order: ProductionDetail;
  onDone: () => void;
}) {
  const complete = useCompleteProduction();
  const [error, setError] = useState<string | undefined>();
  const form = useForm<CompleteFormValues>({
    resolver: zodResolver(completeFormSchema),
    defaultValues: {
      items: order.items.map((item) => ({
        itemId: item.id,
        produced: String(item.quantityPlanned),
        defective: '0',
      })),
    },
  });
  const fields = useFieldArray({ control: form.control, name: 'items' });
  const errors = form.formState.errors;

  const submit = form.handleSubmit(async (values) => {
    setError(undefined);
    for (const [index, item] of values.items.entries()) {
      const planned = order.items[index]?.quantityPlanned ?? 0;
      const total =
        (parseCount(item.produced) ?? 0) + (parseCount(item.defective) ?? 0);
      if (total > planned) {
        form.setError(`items.${index}.produced`, {
          message: `Producido + defectuoso no puede superar ${planned}.`,
        });
        return;
      }
    }
    try {
      await complete.mutateAsync({
        id: order.id,
        result: {
          items: values.items.map((item) => ({
            itemId: item.itemId,
            produced: parseCount(item.produced) ?? 0,
            defective: parseCount(item.defective) ?? 0,
          })),
        },
      });
      onDone();
    } catch (cause) {
      setError(describeError(cause));
    }
  });

  return (
    <Card className="p-6">
      <h2 className="mb-1 font-display text-[17px] font-bold">
        Completar producción
      </h2>
      <p className="mb-4 text-sm text-muted-foreground">
        Solo lo producido entra al inventario.
      </p>
      <RequiredFields schema={completeFormSchema}>
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          {fields.fields.map((field, index) => {
            const item = order.items[index];
            return (
              <fieldset key={field.id} className="grid gap-3 md:grid-cols-3">
                <legend className="mb-2 text-sm font-semibold">
                  {item?.description} (planificadas {item?.quantityPlanned})
                </legend>
                <TextField
                  label={`Producidas ${index + 1}`}
                  inputMode="numeric"
                  error={errors.items?.[index]?.produced?.message}
                  {...form.register(`items.${index}.produced`)}
                />
                <TextField
                  label={`Defectuosas ${index + 1}`}
                  inputMode="numeric"
                  error={errors.items?.[index]?.defective?.message}
                  {...form.register(`items.${index}.defective`)}
                />
              </fieldset>
            );
          })}
          {error ? <Alert tone="error">{error}</Alert> : null}
          <div className="flex gap-2">
            <Button type="submit" disabled={complete.isPending}>
              Completar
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
