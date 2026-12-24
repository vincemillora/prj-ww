import { describe, expect, it } from 'vitest';

import { mapsEmbedUrl, mapsSearchUrl } from '@/lib/maps';

describe('maps URLs', () => {
  it('encodes the search text so it cannot add its own parameters', () => {
    expect(mapsSearchUrl('A & B')).toBe(
      'https://www.google.com/maps/search/?api=1&query=A%20%26%20B',
    );
    expect(mapsEmbedUrl('A & B')).toBe(
      'https://www.google.com/maps?q=A%20%26%20B&z=17&output=embed',
    );
  });

  it('centres the embed when a position is given', () => {
    expect(mapsEmbedUrl('Church', '6.1,125.1')).toContain('&ll=6.1,125.1&');
  });
});
