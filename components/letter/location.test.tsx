import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Location } from '@/components/letter/location';
import { WEDDING_EVENT } from '@/lib/wedding';

describe('Location', () => {
  beforeEach(() => {
    // jsdom has no IntersectionObserver; the maps and the reveals both use one.
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
  });

  it('lists the ceremony first and the reception second', () => {
    render(<Location />);

    const [ceremony, reception, ...rest] = screen.getAllByRole('listitem');
    expect(rest).toHaveLength(0);

    expect(within(ceremony).getByText('The Ceremony')).toBeInTheDocument();
    expect(
      within(ceremony).getByText('Saint Michael the Archangel Parish'),
    ).toBeInTheDocument();
    expect(within(ceremony).getByText(/Yumang St/)).toBeInTheDocument();

    expect(within(reception).getByText('The Reception')).toBeInTheDocument();
    expect(within(reception).getByText('Grand Summit Hotel')).toBeInTheDocument();
    expect(within(reception).getByText(/Honorio Arriola St/)).toBeInTheDocument();
  });

  it('gives each place its own, separately named maps link', () => {
    render(<Location />);

    // The church link carries the exact pin, since its name is a common one.
    expect(
      screen.getByRole('link', { name: /Google Maps: Saint Michael/ }),
    ).toHaveAttribute('href', expect.stringContaining('0x7057e804e262172'));
    expect(
      screen.getByRole('link', { name: /Google Maps: Grand Summit/ }),
    ).toHaveAttribute('href', expect.stringContaining('Grand%20Summit%20Hotel'));
  });

  it('sends calendar guests to the church first', () => {
    expect(WEDDING_EVENT.location).toMatch(/^Saint Michael/);
    expect(WEDDING_EVENT.details).toMatch(/Grand Summit Hotel/);
  });
});
