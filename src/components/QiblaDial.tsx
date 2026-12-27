interface QiblaDialProps {
  bearing: number | null;
  heading?: number | null;
  size?: number;
}

export function QiblaDial({ bearing, heading = null, size = 240 }: QiblaDialProps) {
  // Dial rotates by -heading if live compass heading is present
  const dialRotation = heading !== null ? -heading : 0;
  // Arrow points to bearing relative to north (and moves with dial)
  const arrowAngle = bearing !== null ? bearing : 0;

  return (
    <div
      className="relative mx-auto flex items-center justify-center select-none"
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 240 240"
        className="h-full w-full"
        role="img"
        aria-label={
          bearing !== null
            ? `Qibla compass pointing to ${bearing.toFixed(1)} degrees from true north`
            : 'Qibla compass waiting for location'
        }
      >
        {/* Outer ring */}
        <circle cx="120" cy="120" r="112" fill="var(--card)" stroke="var(--border)" strokeWidth="1.5" />
        <circle cx="120" cy="120" r="98" fill="none" stroke="var(--border)" strokeOpacity="0.6" strokeDasharray="2 6" />

        {/* Rotating compass rose */}
        <g
          style={{
            transform: `rotate(${dialRotation}deg)`,
            transformOrigin: '120px 120px',
            transition: 'transform 160ms linear',
          }}
        >
          {/* Tick marks every 15 degrees */}
          {Array.from({ length: 24 }).map((_, i) => {
            const angle = i * 15;
            const major = angle % 90 === 0;
            const medium = angle % 45 === 0 && !major;
            return (
              <line
                key={angle}
                x1="120"
                y1={major ? 14 : medium ? 18 : 22}
                x2="120"
                y2={major ? 28 : 28}
                stroke={angle === 0 ? 'var(--primary)' : 'var(--muted-foreground)'}
                strokeOpacity={major ? 0.9 : 0.4}
                strokeWidth={major ? 2 : 1}
                transform={`rotate(${angle} 120 120)`}
              />
            );
          })}

          {/* Cardinal labels */}
          <text x="120" y="45" textAnchor="middle" fill="var(--primary)" fontSize="13" fontWeight="600">N</text>
          <text x="196" y="125" textAnchor="middle" fill="var(--muted-foreground)" fontSize="12" fontWeight="500">E</text>
          <text x="120" y="205" textAnchor="middle" fill="var(--muted-foreground)" fontSize="12" fontWeight="500">S</text>
          <text x="44" y="125" textAnchor="middle" fill="var(--muted-foreground)" fontSize="12" fontWeight="500">W</text>

          {/* Qibla Bearing Indicator */}
          {bearing !== null && (
            <g
              style={{
                transform: `rotate(${arrowAngle}deg)`,
                transformOrigin: '120px 120px',
                transition: 'transform 350ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <line
                x1="120"
                y1="120"
                x2="120"
                y2="34"
                stroke="var(--primary)"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <polygon points="120,24 111,42 129,42" fill="var(--primary)" />
              {/* Small Kaaba square badge near tip */}
              <rect
                x="112"
                y="54"
                width="16"
                height="16"
                rx="3"
                fill="var(--foreground)"
                stroke="var(--gold)"
                strokeWidth="1.8"
              />
              <line x1="112" y1="60" x2="128" y2="60" stroke="var(--gold)" strokeWidth="1.8" />
            </g>
          )}
        </g>

        {/* Center pivot */}
        <circle cx="120" cy="120" r="8" fill="var(--card)" stroke="var(--primary)" strokeWidth="2.5" />
        <circle cx="120" cy="120" r="3" fill="var(--primary)" />

        {/* Static top phone heading reference tick when live compass active */}
        {heading !== null && (
          <polygon points="120,2 115,10 125,10" fill="var(--gold)" />
        )}
      </svg>
    </div>
  );
}
