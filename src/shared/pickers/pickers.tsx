import { useQuery } from '@tanstack/react-query';
import type { ComponentProps } from 'react';
import { branchesQueryOptions } from '../api/branches';
import {
  customersControllerList,
  materialsControllerList,
  suppliersControllerList,
  variantsControllerList,
} from '../api/generated/endpoints';
import {
  customerPageSchema,
  materialPageSchema,
  supplierPageSchema,
  variantPageSchema,
} from '../api/entities';
import { queryKeys } from '../api/query-keys';
import { parseResponse } from '../api/response-schemas';
import { SelectField } from '../ui/select-field';

type PickerProps = Omit<ComponentProps<typeof SelectField>, 'options'>;

const PICKER_SIZE = 100;

/** Active branches of the business. */
export function BranchSelect(props: PickerProps) {
  const query = useQuery(branchesQueryOptions({ pageSize: PICKER_SIZE }));
  const options = (query.data?.data ?? [])
    .filter((branch) => branch.isActive)
    .map((branch) => ({ value: branch.id, label: branch.name }));
  return <SelectField options={options} {...props} />;
}

export function CustomerSelect(props: PickerProps) {
  const query = useQuery({
    queryKey: [...queryKeys.customers, 'picker'],
    queryFn: async () =>
      parseResponse(
        customerPageSchema,
        await customersControllerList({ pageSize: PICKER_SIZE }),
      ),
  });
  const options = (query.data?.data ?? []).map((customer) => ({
    value: customer.id,
    label: customer.name,
  }));
  return <SelectField options={options} {...props} />;
}

export function SupplierSelect(props: PickerProps) {
  const query = useQuery({
    queryKey: [...queryKeys.suppliers, 'picker'],
    queryFn: async () =>
      parseResponse(
        supplierPageSchema,
        await suppliersControllerList({ pageSize: PICKER_SIZE }),
      ),
  });
  const options = (query.data?.data ?? []).map((supplier) => ({
    value: supplier.id,
    label: supplier.name,
  }));
  return <SelectField options={options} {...props} />;
}

export function MaterialSelect(props: PickerProps) {
  const query = useQuery({
    queryKey: [...queryKeys.materials, 'picker'],
    queryFn: async () =>
      parseResponse(
        materialPageSchema,
        await materialsControllerList({ pageSize: PICKER_SIZE }),
      ),
  });
  const options = (query.data?.data ?? []).map((material) => ({
    value: material.id,
    label: `${material.name} (${material.code})`,
  }));
  return <SelectField options={options} {...props} />;
}

/** Variants as "Modelo · talla · color (SKU)". */
export function VariantSelect(props: PickerProps) {
  const query = useQuery({
    queryKey: [...queryKeys.catalog, 'variant-picker'],
    queryFn: async () =>
      parseResponse(
        variantPageSchema,
        await variantsControllerList({ pageSize: PICKER_SIZE }),
      ),
  });
  const options = (query.data?.data ?? []).map((variant) => ({
    value: variant.id,
    label: `${variant.productName} · ${variant.size} · ${variant.color} (${variant.sku})`,
  }));
  return <SelectField options={options} {...props} />;
}

/** Shared hook for screens that need the variants with their price (order form). */
export function useVariantOptions() {
  return useQuery({
    queryKey: [...queryKeys.catalog, 'variant-picker'],
    queryFn: async () =>
      parseResponse(
        variantPageSchema,
        await variantsControllerList({ pageSize: PICKER_SIZE }),
      ),
  });
}

/** id → label maps for screens that only receive ids (movement history). */
export function useMaterialLabels(): (id: string) => string {
  const query = useQuery({
    queryKey: [...queryKeys.materials, 'picker'],
    queryFn: async () =>
      parseResponse(
        materialPageSchema,
        await materialsControllerList({ pageSize: PICKER_SIZE }),
      ),
  });
  const map = new Map((query.data?.data ?? []).map((m) => [m.id, m.name]));
  return (id) => map.get(id) ?? id.slice(0, 8);
}

export function useVariantLabels(): (id: string) => string {
  const query = useVariantOptions();
  const map = new Map(
    (query.data?.data ?? []).map((v) => [
      v.id,
      `${v.productName} · ${v.size} · ${v.color}`,
    ]),
  );
  return (id) => map.get(id) ?? id.slice(0, 8);
}

export function useBranchLabels(): (id: string) => string {
  const query = useQuery(branchesQueryOptions({ pageSize: PICKER_SIZE }));
  const map = new Map((query.data?.data ?? []).map((b) => [b.id, b.name]));
  return (id) => map.get(id) ?? id.slice(0, 8);
}
