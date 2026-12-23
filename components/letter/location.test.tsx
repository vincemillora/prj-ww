import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Location } from '@/components/letter/location';
import { WEDDING_EVENT } from '@/lib/wedding';

describe('Location', () => {
  beforeEach(() => {
    // jsdom has no IntersectionObserver; the map and the reveals both use one.
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
  });

  it('shows the reception venue with its address and a maps link', () => {
    render(<Location />);

    expect(screen.getByText('Grand Summit Hotel')).toBeInTheDocument();
    expect(screen.getByText('Reception')).toBeInTheDocument();
    expect(screen.getByText(/Honorio Arriola St/)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Open in Google Maps/ }),
    ).toHaveAttribute('href', expect.stringContaining('Grand%20Summit%20Hotel'));
    expect(screen.queryByText('Venue to be decided')).not.toBeInTheDocument();
  });

  it('hides the pager while there are no venue photos', () => {
    render(<Location />);

    expect(
      screen.queryByRole('button', { name: 'Next card' }),
    ).not.toBeInTheDocument();
  });

  it('does not present the hotel as the ceremony place', () => {
    render(<Location />);

    expect(screen.getByText(/ceremony place here once/)).toBeInTheDocument();
    expect(WEDDING_EVENT.location).toMatch(/ceremony place to be announced/);
  });
});
