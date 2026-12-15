import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from '@tanstack/react-router';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { describeError } from '@/shared/api/error-message';
import type { Recipe } from '@/shared/api/entities';
import { parseQuantity } from '@/shared/forms/numbers';
import { canAccess } from '@/shared/auth/can';
import { useSession } from '@/shared/auth/session-context';
import { PageHeader } from '@/shared/layout/page-header';
import { MaterialSelect, useVariantLabels } from '@/shared/pickers/pickers';
import { Alert } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { ListState } from '@/shared/ui/list-state';
import { TextField } from '@/shared/ui/text-field';
import { useSetRecipe } from '../api/mutations';
import { recipeQueryOptions } from '../api/queries';
import {
  recipeFormSchema,
  type RecipeFormValues,
} from '../forms/production.schema';
import { RequiredFields } from '@/shared/forms/required-fields';

function RecipeForm({
  variantId,
  recipe,
}: {
  variantId: string;
  recipe: Recipe;
}) {
  const { user } = useSession();
  const canManage = canAccess(user, ['admin', 'production']);
  const save = useSetRecipe();
  const [error, setError] = useState<string | undefined>();
  const [saved, setSaved] = useState(false);
  const form = useForm<RecipeFormValues>({
    resolver: zodResolver(recipeFormSchema),
    defaultValues: {
      lines: recipe.lines.map((line) => ({
        materialId: line.materialId,
        quantityPerUnit: String(line.quantityPerUnit),
      })),
    },
  });
  const lines = useFieldArray({ control: form.control, name: 'lines' });
  const errors = form.formState.errors;

  const submit = form.handleSubmit(async (values) => {
    setError(undefined);
    setSaved(false);
    try {
      await save.mutateAsync({
        variantId,
        recipe: {
          lines: values.lines.map((line) => ({
            materialId: line.materialId,
            quantityPerUnit: parseQuantity(line.quantityPerUnit) ?? 0,
          })),
        },
      });
      setSaved(true);
    } catch (cause) {
      setError(describeError(cause));
    }
  });

  return (
    <RequiredFields schema={recipeFormSchema}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Card className="flex flex-col gap-4 p-6">
          {lines.fields.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Esta variante todavía no tiene receta.
            </p>
          ) : null}
          <ul className="flex flex-col gap-4">
            {lines.fields.map((field, index) => (
              <li
                key={field.id}
                className="grid items-end gap-3 md:grid-cols-[1fr_10rem_auto]"
              >
                <MaterialSelect
                  label={`Material ${index + 1}`}
                  placeholder="Elige un material"
                  disabled={!canManage}
                  error={errors.lines?.[index]?.materialId?.message}
                  {...form.register(`lines.${index}.materialId`)}
                />
                <TextField
                  label={`Cantidad por unidad ${index + 1}`}
                  inputMode="decimal"
                  disabled={!canManage}
                  error={errors.lines?.[index]?.quantityPerUnit?.message}
                  {...form.register(`lines.${index}.quantityPerUnit`)}
                />
                {canManage ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label={`Quitar material ${index + 1}`}
                    onClick={() => lines.remove(index)}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
          {canManage ? (
            <div>
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  lines.append({ materialId: '', quantityPerUnit: '1' })
                }
              >
                <Plus aria-hidden="true" />
                Agregar material
              </Button>
            </div>
          ) : null}
        </Card>
        {error ? <Alert tone="error">{error}</Alert> : null}
        {saved ? <Alert tone="success">Receta guardada.</Alert> : null}
        {canManage ? (
          <div>
            <Button type="submit" disabled={save.isPending}>
              Guardar receta
            </Button>
          </div>
        ) : null}
      </form>
    </RequiredFields>
  );
}

export function RecipePage() {
  const { variantId } = useParams({ strict: false }) as { variantId: string };
  const recipe = useQuery(recipeQueryOptions(variantId));
  const variantLabel = useVariantLabels();

  return (
    <section className="flex max-w-3xl flex-col gap-6">
      <Link
        to="/recipes"
        className="flex items-center gap-1 text-sm text-primary hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Recetas
      </Link>
      <PageHeader title="Receta" description={variantLabel(variantId)} />
      <ListState
        isPending={recipe.isPending}
        error={recipe.error}
        isEmpty={false}
        emptyText=""
      >
        {recipe.data ? (
          <RecipeForm
            key={JSON.stringify(recipe.data)}
            variantId={variantId}
            recipe={recipe.data}
          />
        ) : null}
      </ListState>
    </section>
  );
}
