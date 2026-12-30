type IconProps = {
  className?: string;
};

export function PointsIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="2.5" fill="currentColor" />
      <circle cx="12" cy="12" r="6" stroke="currentColor" strokeWidth="1.5" opacity="0.55" />
      <circle cx="12" cy="12" r="9.25" stroke="currentColor" strokeWidth="1.25" opacity="0.3" />
    </svg>
  );
}

export function AnimationIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M8.5 6.8v10.4c0 .7.75 1.12 1.34.74l8.2-5.2a.9.9 0 0 0 0-1.48l-8.2-5.2A.9.9 0 0 0 8.5 6.8Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function AnimationStopIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="7.5" y="7.5" width="9" height="9" rx="1.5" fill="currentColor" />
    </svg>
  );
}

export function BeaconsIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="4" y="10" width="16" height="3.5" rx="1.2" fill="currentColor" />
      <path
        d="M7 10V7.8M12 10V6.5M17 10V7.8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M7 6.2 5.8 4.6M12 5 12 3.2M17 6.2l1.2-1.6"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.75"
      />
    </svg>
  );
}

export function LightOnIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 3.25a5.25 5.25 0 0 0-2.9 9.62c.42.3.7.74.78 1.24l.16 1.04h3.92l.16-1.04c.08-.5.36-.94.78-1.24A5.25 5.25 0 0 0 12 3.25Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M10.2 17.1h3.6M10.6 19.25h2.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M12 1.5v1.1M4.9 5.2l.85.85M19.1 5.2l-.85.85M2.75 12h1.1M20.15 12h1.1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M5.4 8.35l.7.35M18.6 8.35l-.7.35" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" opacity="0.75" />
    </svg>
  );
}

export function LightOffIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 3.25a5.25 5.25 0 0 0-2.9 9.62c.42.3.7.74.78 1.24l.16 1.04h3.92l.16-1.04c.08-.5.36-.94.78-1.24A5.25 5.25 0 0 0 12 3.25Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M10.2 17.1h3.6M10.6 19.25h2.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M5 5l14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function InteriorEnterIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="8.25" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="2.15" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M12 9.85V5.2M10.35 12.95 6.55 16.1M13.65 12.95l3.8 3.15"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M7.35 8.85a6.7 6.7 0 0 1 9.3 0M6.55 16.1a6.85 6.85 0 0 0 10.9 0"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        opacity="0.55"
      />
    </svg>
  );
}

export function InteriorExitIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4.6 14.4h14.8M6.2 14.4l1.15-3.55c.3-.92.9-1.55 1.85-1.55h5.6c.95 0 1.55.63 1.85 1.55L18 14.4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.35 10.2h9.3M5.55 14.4v2.35c0 .55.4.95.95.95h1.35c.55 0 .95-.4.95-.95V14.4M14.35 14.4v2.35c0 .55.4.95.95.95h1.35c.55 0 .95-.4.95-.95V14.4"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="8.15" cy="16.75" r="1.15" fill="currentColor" />
      <circle cx="15.85" cy="16.75" r="1.15" fill="currentColor" />
      <path
        d="M9.1 9.1c.55-.85 1.45-1.35 2.9-1.35s2.35.5 2.9 1.35"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SoundOnIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4.5 9.25h2.35L11.2 6.1a.75.75 0 0 1 1.2.6v10.6a.75.75 0 0 1-1.2.6L6.85 14.75H4.5A1.25 1.25 0 0 1 3.25 13.5v-2.5C3.25 9.81 3.81 9.25 4.5 9.25Z"
        fill="currentColor"
      />
      <path
        d="M14.6 9.15a3.1 3.1 0 0 1 0 5.7M16.85 7.1a5.6 5.6 0 0 1 0 9.8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SoundOffIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4.5 9.25h2.35L11.2 6.1a.75.75 0 0 1 1.2.6v10.6a.75.75 0 0 1-1.2.6L6.85 14.75H4.5A1.25 1.25 0 0 1 3.25 13.5v-2.5C3.25 9.81 3.81 9.25 4.5 9.25Z"
        fill="currentColor"
      />
      <path d="M5 5l14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function ArIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        fill="currentColor"
        d="M13.8125 17.6364V6H17.7443C18.6534 6 19.3996 6.1553 19.983 6.46591C20.5663 6.77273 20.9981 7.19508 21.2784 7.73295C21.5587 8.27083 21.6989 8.88258 21.6989 9.56818C21.6989 10.2538 21.5587 10.8617 21.2784 11.392C20.9981 11.9223 20.5682 12.339 19.9886 12.642C19.4091 12.9413 18.6686 13.0909 17.767 13.0909H14.5852V11.8182H17.7216C18.3428 11.8182 18.8428 11.7273 19.2216 11.5455C19.6042 11.3636 19.8807 11.1061 20.0511 10.7727C20.2254 10.4356 20.3125 10.0341 20.3125 9.56818C20.3125 9.10227 20.2254 8.69508 20.0511 8.34659C19.8769 7.99811 19.5985 7.72917 19.2159 7.53977C18.8333 7.34659 18.3277 7.25 17.6989 7.25H15.2216V17.6364H13.8125ZM19.2898 12.4091L22.1534 17.6364H20.517L17.6989 12.4091H19.2898Z"
      />
      <path
        fill="currentColor"
        d="M3.47727 17.6364H2L6.27273 6H7.72727L12 17.6364H10.5227L7.04545 7.84091H6.95455L3.47727 17.6364ZM4.02273 13.0909H9.97727V14.3409H4.02273V13.0909Z"
      />
    </svg>
  );
}

export function LoaderIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 50 50" aria-hidden>
      <path
        fill="currentColor"
        d="M43.935,25.145c0-10.318-8.364-18.683-18.683-18.683c-10.318,0-18.683,8.365-18.683,18.683h4.068c0-8.071,6.543-14.615,14.615-14.615c8.072,0,14.615,6.543,14.615,14.615H43.935z"
      >
        <animateTransform
          attributeType="xml"
          attributeName="transform"
          type="rotate"
          from="0 25 25"
          to="360 25 25"
          dur="0.6s"
          repeatCount="indefinite"
        />
      </path>
    </svg>
  );
}
