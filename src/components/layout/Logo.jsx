import Link from "next/link";

export function Logo({ href = "/" }) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-2.5 focus:outline-none"
      aria-label="PixelMart Home"
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-6 w-6 shrink-0 transition-transform duration-200 group-hover:scale-105"
      >
        <defs>
          <linearGradient
            id="pixelmartIconGrad"
            x1="2"
            y1="2"
            x2="22"
            y2="22"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="var(--brand-primary)" />
            <stop offset="100%" stopColor="var(--brand-secondary)" />
          </linearGradient>
        </defs>
        <rect x="3" y="3" width="6.5" height="6.5" rx="1.6" fill="url(#pixelmartIconGrad)" />
        <rect
          x="13.5"
          y="3"
          width="6.5"
          height="6.5"
          rx="1.6"
          fill="url(#pixelmartIconGrad)"
          fillOpacity="0.55"
        />
        <rect
          x="3"
          y="13.5"
          width="6.5"
          height="6.5"
          rx="1.6"
          fill="url(#pixelmartIconGrad)"
          fillOpacity="0.55"
        />
        <path
          d="M17.2 12.2L18.4 15.3L21.5 16.5L18.4 17.7L17.2 20.8L16 17.7L12.9 16.5L16 15.3L17.2 12.2Z"
          fill="url(#pixelmartIconGrad)"
        />
      </svg>
      <span className="font-sans text-lg font-extrabold tracking-tight text-foreground">
        Pixel
        <span className="bg-[image:var(--brand-gradient)] bg-clip-text text-transparent">
          Mart
        </span>
      </span>
    </Link>
  );
}