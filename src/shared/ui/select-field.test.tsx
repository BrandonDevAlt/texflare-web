import { fireEvent, render, screen } from '@testing-library/react';
import { useForm } from 'react-hook-form';
import { SelectField } from './select-field';

const options = [
  { value: 'a', label: 'Alfa' },
  { value: 'b', label: 'Beta' },
];

function Harness({ onSubmit }: { onSubmit: (value: string) => void }) {
  const form = useForm({ defaultValues: { pick: 'b' } });
  return (
    <form onSubmit={form.handleSubmit((values) => onSubmit(values.pick))}>
      <SelectField
        label="Letra"
        options={options}
        placeholder="Elige"
        {...form.register('pick')}
      />
      <button type="submit">Enviar</button>
    </form>
  );
}

describe('SelectField', () => {
  it('shows the registered default value in the visible control', () => {
    render(<Harness onSubmit={() => undefined} />);
    expect(screen.getByRole('combobox', { name: 'Letra' })).toHaveTextContent(
      'Beta',
    );
  });

  it('feeds react-hook-form through the hidden native select', async () => {
    const onSubmit = vi.fn();
    const { container } = render(<Harness onSubmit={onSubmit} />);
    const native = container.querySelector('select') as HTMLSelectElement;
    fireEvent.change(native, { target: { value: 'a' } });
    fireEvent.click(screen.getByText('Enviar'));
    await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledWith('a'));
  });
});
