import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { FormDialog, useReportDirty } from './form-shell';

function Child({ dirty }: { dirty: boolean }) {
  useReportDirty(dirty);
  return <p>contenido</p>;
}

function Harness({ dirty }: { dirty: boolean }) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <p>{open ? 'abierto' : 'cerrado'}</p>
      <FormDialog open={open} onClose={() => setOpen(false)} title="Nuevo">
        <Child dirty={dirty} />
      </FormDialog>
    </>
  );
}

describe('FormDialog', () => {
  it('closes right away when the form is clean', async () => {
    render(<Harness dirty={false} />);
    await userEvent.keyboard('{Escape}');
    expect(screen.getByText('cerrado')).toBeInTheDocument();
  });

  it('asks before discarding unsaved changes', async () => {
    render(<Harness dirty />);
    await userEvent.keyboard('{Escape}');
    expect(screen.getByText('abierto')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Descartar' }));
    expect(screen.getByText('cerrado')).toBeInTheDocument();
  });

  it('keeps editing when the user declines', async () => {
    render(<Harness dirty />);
    await userEvent.keyboard('{Escape}');
    await userEvent.click(
      screen.getByRole('button', { name: 'Seguir editando' }),
    );
    expect(screen.getByText('contenido')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Descartar' })).toBeNull();
  });
});
