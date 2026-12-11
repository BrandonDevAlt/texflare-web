import { useNavigate, useSearch } from '@tanstack/react-router';
import type { ReportSearch } from '../search';
import { TextField } from '@/shared/ui/text-field';
import { SelectField } from '@/shared/ui/select-field';

/** Date range (and optional grouping) bound to the URL. */
export function RangeFilter({
  search,
  withGroup = false,
}: {
  search: ReportSearch;
  withGroup?: boolean;
}) {
  const navigate = useNavigate();
  useSearch({ strict: false });
  const set = (patch: Partial<ReportSearch>) =>
    void navigate({
      search: ((prev: Record<string, unknown>) => ({
        ...prev,
        ...patch,
      })) as never,
      replace: true,
    });
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <TextField
        label="Desde"
        type="date"
        value={search.from}
        max={search.to}
        onChange={(event) =>
          event.target.value && set({ from: event.target.value })
        }
      />
      <TextField
        label="Hasta"
        type="date"
        value={search.to}
        min={search.from}
        onChange={(event) =>
          event.target.value && set({ to: event.target.value })
        }
      />
      {withGroup ? (
        <SelectField
          label="Agrupar por"
          value={search.groupBy}
          onChange={(event) =>
            set({ groupBy: event.target.value === 'month' ? 'month' : 'day' })
          }
          options={[
            { value: 'day', label: 'Día' },
            { value: 'month', label: 'Mes' },
          ]}
        />
      ) : null}
    </div>
  );
}
