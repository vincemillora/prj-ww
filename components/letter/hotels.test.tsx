import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Hotels } from '@/components/letter/hotels';

describe('Hotels', () => {
  beforeEach(() => {
    // jsdom has no IntersectionObserver; the reveals use one.
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
  });

  it('names each maps link after its hotel', () => {
    render(<Hotels />);
    for (const name of [/Maps: Greenleaf/, /Maps: Microtel/]) {
      expect(screen.getByRole('link', { name })).toBeInTheDocument();
    }
  });
});
