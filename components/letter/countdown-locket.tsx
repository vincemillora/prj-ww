import Image from "next/image";

const LOCKET_SIZES =
  "(max-width: 608px) 19rem, (max-width: 896px) 50vw, 28rem";

export function CountdownLocket(): React.JSX.Element {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative mb-8 aspect-[4/3] w-[clamp(19rem,50vw,28rem)]"
      data-testid="countdown-locket"
    >
      <Image
        alt=""
        fill
        loading="lazy"
        sizes={LOCKET_SIZES}
        className="absolute inset-0 h-full w-full object-contain"
        data-testid="countdown-locket-ribbon"
        src="/locket/ribbon.webp"
      />
      <svg
        className="absolute inset-0 h-full w-full"
        data-testid="countdown-locket-photos"
        style={{
          maskImage: "url(/locket/locket-window-mask.webp)",
          maskSize: "100% 100%",
          WebkitMaskImage: "url(/locket/locket-window-mask.webp)",
          WebkitMaskSize: "100% 100%",
        }}
        viewBox="0 0 800 600"
      >
        {/* Childhood photos. Each 300x300 window starts at (x, 210); the
            visible heart inside it is ~240px across. The photo is centred
            dx/dy from the window centre and tilted around the window centre.

            `size` sets the zoom. The photo must still fill the heart on its
            own after the nudge and tilt, or its edge shows inside the heart;
            the smallest size that does depends on where the photo sits.
            - Groom: 300, face near the heart's centre.
            - Bride: her face fills more of her photo (eye spacing ~135px vs
              the groom's ~114px), so she is drawn smaller to look the same
              scale. 264 is about as small as fills the heart (measured minimum
              ~262 at this position), which sits her face slightly low; going
              smaller would push it lower still or expose the photo's edge. */}
        {[
          { x: 65, dx: 7, dy: 32, rotate: -15, size: 300, src: "/locket/groom.jpg" },
          { x: 435, dx: -18, dy: 46, rotate: 15, size: 264, src: "/locket/bride.jpg" },
        ].map(({ x, dx, dy, rotate, size, src }) => (
          <image
            data-testid="countdown-locket-photo"
            height={size}
            href={src}
            key={x}
            preserveAspectRatio="xMidYMid slice"
            transform={`rotate(${rotate} ${x + 150} 360)`}
            width={size}
            x={x + 150 + dx - size / 2}
            y={360 + dy - size / 2}
          />
        ))}
      </svg>
      <Image
        alt=""
        fill
        loading="lazy"
        sizes={LOCKET_SIZES}
        className="absolute inset-0 h-full w-full object-contain"
        data-testid="countdown-locket-frame"
        src="/locket/locket-frame.webp"
      />
    </div>
  );
}
