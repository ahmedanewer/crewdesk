import React from "react";

interface CrewDeskLogoProps {
  size?: number;
  animated?: boolean;
  className?: string;
}

export const CrewDeskLogo: React.FC<CrewDeskLogoProps> = ({
  size = 28,
  animated = true,
  className = "",
}) => {
  const radius = Math.max(7, Math.round(size * 0.26));
  return (
    <div
      style={{ width: size, height: size, borderRadius: radius }}
      className={`relative flex shrink-0 items-center justify-center overflow-hidden bg-[#1B332B] shadow-sm ring-1 ring-[#E4713A]/30 ${
        animated ? "crewdesk-logo-glow" : ""
      } ${className}`}
    >
      <svg
        width={Math.round(size * 0.92)}
        height={Math.round(size * 0.92)}
        viewBox="0 0 256 256"
        fill="none"
        className="relative z-10"
      >
        <rect x="40" y="184" width="176" height="12" rx="6" fill="#E4713A" />
        <circle cx="74" cy="126" r="13" fill="#F4EEE3" fillOpacity="0.92" />
        <rect x="62" y="144" width="24" height="40" rx="12" fill="#F4EEE3" fillOpacity="0.55" />
        <circle cx="128" cy="86" r="15" fill="#E4713A" />
        <rect x="114" y="106" width="28" height="78" rx="14" fill="#E4713A" />
        <circle cx="182" cy="114" r="13" fill="#F4EEE3" fillOpacity="0.92" />
        <rect x="170" y="132" width="24" height="52" rx="12" fill="#F4EEE3" fillOpacity="0.55" />
      </svg>
    </div>
  );
};
