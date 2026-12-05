import React, { useId } from 'react'

interface AppLogoIconProps {
  className?: string
  title?: string
}

/**
 * Vector app mark for Invoice Studio matching public/favicon.svg.
 * Uses unique gradient/filter IDs per instance to avoid SVG ID collisions.
 */
export const AppLogoIcon: React.FC<AppLogoIconProps> = ({
  className = 'w-9 h-9',
  title = 'Invoice Studio',
}) => {
  const uid = useId().replace(/:/g, '')
  const bgId = `app-bg-${uid}`
  const sheetId = `app-sheet-${uid}`
  const badgeId = `app-badge-${uid}`

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      fill="none"
      className={className}
      role="img"
      aria-label={title}
    >
      <defs>
        <linearGradient
          id={bgId}
          x1="40"
          y1="28"
          x2="472"
          y2="484"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#AE1E37" />
          <stop offset="50%" stopColor="#8E162B" />
          <stop offset="100%" stopColor="#4A0714" />
        </linearGradient>
        <linearGradient
          id={sheetId}
          x1="242"
          y1="92"
          x2="242"
          y2="404"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FAF3F5" />
        </linearGradient>
        <linearGradient
          id={badgeId}
          x1="306"
          y1="308"
          x2="398"
          y2="404"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="55%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
      </defs>

      <rect
        x="16"
        y="16"
        width="480"
        height="480"
        rx="116"
        fill={`url(#${bgId})`}
      />
      <rect
        x="18"
        y="18"
        width="476"
        height="476"
        rx="114"
        stroke="#FFE8ED"
        strokeOpacity="0.22"
        strokeWidth="4"
      />

      <path
        d="M150 90H298L356 148V382C356 395.255 345.255 406 332 406H150C136.745 406 126 395.255 126 382V114C126 100.745 136.745 90 150 90Z"
        fill={`url(#${sheetId})`}
      />
      <path d="M298 90V148H356L298 90Z" fill="#EBD1D8" />

      <rect x="158" y="130" width="96" height="24" rx="12" fill="#8E162B" />
      <circle cx="273" cy="142" r="8" fill="#E11D48" fillOpacity="0.4" />

      <rect x="158" y="188" width="164" height="16" rx="8" fill="#D0BEC3" />
      <rect x="158" y="222" width="126" height="16" rx="8" fill="#DECED3" />
      <rect x="158" y="256" width="144" height="16" rx="8" fill="#DECED3" />

      <rect x="158" y="294" width="164" height="4" rx="2" fill="#EBDFE3" />

      <rect x="158" y="318" width="100" height="22" rx="11" fill="#8E162B" />
      <rect x="158" y="356" width="64" height="12" rx="6" fill="#DECED3" />

      <circle cx="354" cy="356" r="72" fill="#5E0C1C" />
      <circle cx="354" cy="356" r="58" fill={`url(#${badgeId})`} />
      <path
        d="M331 358L348 375L379 340"
        stroke="#FFFFFF"
        strokeWidth="13"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
