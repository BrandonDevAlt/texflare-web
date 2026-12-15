import { Package } from 'lucide-react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RecordTabs, SmartButton, Statusbar } from './record-view';
import { useState } from 'react';

describe('Statusbar', () => {
  it('marks the current step', () => {
    render(
      <Statusbar
        current="confirmed"
        steps={[
          { value: 'draft', label: 'Borrador' },
          { value: 'confirmed', label: 'Confirmado' },
        ]}
      />,
    );
    expect(screen.getByText('Confirmado')).toHaveAttribute(
      'aria-current',
      'step',
    );
    expect(screen.getByText('Borrador')).not.toHaveAttribute('aria-current');
  });
});

describe('SmartButton', () => {
  it('shows the counter and reacts to clicks', async () => {
    const onClick = vi.fn();
    render(
      <SmartButton
        icon={Package}
        count={3}
        label="Pedidos"
        onClick={onClick}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: /3\s*Pedidos/ }));
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe('RecordTabs', () => {
  function Harness() {
    const [tab, setTab] = useState('a');
    return (
      <RecordTabs
        value={tab}
        onValueChange={setTab}
        tabs={[
          { id: 'a', label: 'Uno', count: 2, content: <p>contenido uno</p> },
          { id: 'b', label: 'Dos', content: <p>contenido dos</p> },
        ]}
      />
    );
  }

  it('switches the related list', async () => {
    render(<Harness />);
    expect(screen.getByText('contenido uno')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('tab', { name: 'Dos' }));
    expect(screen.getByText('contenido dos')).toBeInTheDocument();
  });
});
