import { forwardRef } from 'react';
import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

let resize: ResizeObserverCallback;

vi.mock('motion/react', () => ({
  motion: {
    div: forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
      function MotionDiv({ children, style, ...props }, ref) {
        return (
          <div ref={ref} style={style} {...props}>
            {children}
          </div>
        );
      },
    ),
  },
  useInView: () => true,
  useScroll: () => ({ scrollYProgress: {} }),
  useTransform: () => 0,
}));

vi.mock('@/components/letter/use-media-query', () => ({
  usePrefersReducedMotion: () => false,
}));

vi.mock('@/components/letter/motion-image', () => ({
  MotionImage: () => <span aria-hidden="true" />,
}));

vi.mock('@/components/letter/photo-lightbox', () => ({
  MORPH: {},
  PhotoLightbox: () => null,
  photoLayoutId: (id: string) => id,
}));

import { PrenupScrollGallery } from '@/components/letter/prenup-gallery';

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class ResizeObserver {
      constructor(callback: ResizeObserverCallback) {
        resize = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => vi.unstubAllGlobals());

describe('PrenupScrollGallery', () => {
  it('groups every photo exposure into one labelled film strip', () => {
    render(
      <PrenupScrollGallery
        shots={[
          { alt: 'portrait', w: 900, h: 1100, image: '/portrait.jpg' },
          { alt: 'landscape', w: 1400, h: 900, image: '/landscape.jpg' },
        ]}
      />,
    );

    const filmStrip = screen.getByRole('list', { name: 'Prenup film strip' });

    expect(filmStrip).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'View photo: portrait' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'View photo: landscape' })).toBeInTheDocument();
  });

  it('turns the gallery overflow into vertical scroll distance', () => {
    render(
      <PrenupScrollGallery
        shots={[{ alt: 'portrait', w: 900, h: 1100, image: '/portrait.jpg' }]}
      />,
    );

    const container = screen.getByTestId('prenup-scroll-container');
    const viewport = screen.getByRole('region', { name: 'Prenup photos' });
    const track = viewport.firstElementChild as HTMLElement;
    Object.defineProperties(viewport, {
      clientWidth: { configurable: true, value: 300 },
    });
    Object.defineProperties(track, {
      scrollWidth: { configurable: true, value: 900 },
    });

    act(() => resize([], {} as ResizeObserver));

    expect(container).toHaveStyle({ height: 'calc(100svh + 600px)' });
  });

  it('caps exposures to the sticky viewport and keeps focus outside the photo', () => {
    render(
      <PrenupScrollGallery
        shots={[
          { alt: 'photo', w: 900, h: 1100, image: '/photo.jpg' },
          { alt: 'placeholder', w: 1400, h: 900 },
        ]}
      />,
    );

    const photo = screen.getByRole('button', { name: 'View photo: photo' });
    const placeholder = screen.getByText('photo · placeholder').parentElement?.parentElement;

    expect(photo).toHaveClass('h-[min(20rem,calc(100svh-19rem))]');
    expect(photo).toHaveClass('sm:h-[min(30rem,calc(100svh-25rem))]');
    expect(photo).toHaveClass('focus-visible:outline-offset-4');
    expect(placeholder).toHaveClass('h-[min(20rem,calc(100svh-19rem))]');
    expect(placeholder).toHaveClass('sm:h-[min(30rem,calc(100svh-25rem))]');
  });

  it('scrolls the page to a photo reached by keyboard', () => {
    render(
      <PrenupScrollGallery
        shots={[{ alt: 'portrait', w: 900, h: 1100, image: '/portrait.jpg' }]}
      />,
    );
    const scrollTo = vi.fn();
    vi.stubGlobal('scrollTo', scrollTo);
    const viewport = screen.getByRole('region', { name: 'Prenup photos' });
    const exposure = screen.getByRole('listitem');
    Object.defineProperty(viewport, 'clientWidth', { value: 300 });
    Object.defineProperty(viewport.firstElementChild, 'scrollWidth', { value: 900 });
    Object.defineProperties(exposure, {
      offsetLeft: { value: 400 },
      offsetWidth: { value: 100 },
    });
    act(() => resize([], {} as ResizeObserver));

    const photo = screen.getByRole('button');
    vi.spyOn(photo, 'matches').mockReturnValue(true);
    act(() => photo.focus());

    // Centred: the photo starts at 400, with 100px of screen on either side.
    expect(scrollTo).toHaveBeenCalledWith({ top: 300 });
  });

  it('keeps the heading with the strip', () => {
    render(<PrenupScrollGallery shots={[]} heading={<h2>Photos</h2>} />);

    expect(
      screen.getByTestId('prenup-scroll-container'),
    ).toContainElement(screen.getByRole('heading', { name: 'Photos' }));
  });
});
