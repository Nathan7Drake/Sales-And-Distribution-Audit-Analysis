import React from "react";

interface LogoProps {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
  lightMode?: boolean;
}

export default function CompanyLogo({
  className = "",
  showText = true,
  size = "md",
  lightMode = false
}: LogoProps) {
  // Determine dimensions
  const dims = {
    sm: { logo: 32, textClass: "text-base" },
    md: { logo: 48, textClass: "text-lg" },
    lg: { logo: 72, textClass: "text-2xl" },
    xl: { logo: 120, textClass: "text-4xl font-semibold mt-4" }
  }[size];

  const logoColor = lightMode ? "#0D47A1" : "#38BDF8"; // Deep Navy in Light Mode, Bright Cyan in Dark Mode
  const textColor = lightMode ? "#0D47A1" : "#F8FAFC"; // Deep Navy vs Soft White
  
  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      {/* High-Fidelity SVG Replication of CAP AI Logo */}
      <svg
        width={dims.logo}
        height={dims.logo}
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="transition-all duration-300 transform hover:scale-105"
      >
        {/* Background glow or transparent circular backdrop */}
        <circle cx="100" cy="100" r="95" fill={lightMode ? "#E0F2FE" : "rgba(30, 41, 59, 0.5)"} stroke={logoColor} strokeWidth="1.5" strokeDasharray="3 3" />
        
        {/* Intricate Geometric Circular Patterns (Mandala/Auditing Shield) */}
        <g stroke={logoColor} strokeWidth="2.5" strokeLinecap="round" opacity="0.85">
          {/* Outer Ring Petals */}
          <path d="M 100 12 C 120 40, 140 40, 160 54" />
          <path d="M 160 54 C 170 80, 160 100, 188 100" />
          <path d="M 188 100 C 160 120, 160 140, 146 168" />
          <path d="M 146 168 C 120 178, 100 160, 100 188" />
          <path d="M 100 188 C 80 160, 60 160, 40 146" />
          <path d="M 40 146 C 30 120, 40 100, 12 100" />
          <path d="M 12 100 C 40 80, 40 60, 54 32" />
          <path d="M 54 32 C 80 22, 100 40, 100 12" Z />

          {/* Symmetrical inner arches */}
          <circle cx="100" cy="100" r="75" strokeWidth="1.5" strokeDasharray="5 5" />
          
          <path d="M 100 25 A 75 75 0 0 0 25 100" strokeWidth="1.5" />
          <path d="M 100 25 A 75 75 0 0 1 175 100" strokeWidth="1.5" />
          <path d="M 25 100 A 75 75 0 0 0 100 175" strokeWidth="1.5" />
          <path d="M 175 100 A 75 75 0 0 1 100 175" strokeWidth="1.5" />
          
          <path d="M 100 35 C 115 55, 135 55, 155 65" strokeWidth="1.5" />
          <path d="M 155 65 C 165 80, 155 95, 165 115" strokeWidth="1.5" />
          <path d="M 165 115 C 145 135, 145 145, 135 165" strokeWidth="1.5" />
          <path d="M 135 165 C 115 165, 105 145, 100 165" strokeWidth="1.5" />
          <path d="M 100 165 C 85 145, 65 145, 45 135" strokeWidth="1.5" />
          <path d="M 45 135 C 35 120, 45 105, 35 85" strokeWidth="1.5" />
          <path d="M 35 85 C 55 65, 55 55, 65 35" strokeWidth="1.5" />
          <path d="M 65 35 C 85 35, 95 55, 100 35" strokeWidth="1.5" />
        </g>

        {/* Central Isometric Audit Cube (Hexagon Shape representing Structured Data Block) */}
        <g stroke={logoColor} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
          {/* Hexagon outline */}
          <path d="M 100 68 L 132 86 L 132 118 L 100 136 L 68 118 L 68 86 Z" fill={lightMode ? "rgba(224, 242, 254, 0.8)" : "rgba(15, 23, 42, 0.75)"} />
          {/* Cube inner axes */}
          <path d="M 100 136 L 100 102" />
          <path d="M 100 102 L 68 86" />
          <path d="M 100 102 L 132 86" />
          {/* Segment showing data breakout / audit exception gap */}
          <path d="M 112 75 L 122 81" strokeWidth="1.5" opacity="0.6" />
        </g>

        {/* Floating Digital/Pixel Particles scattering from top right (Breaking Out anomalies / exceptions) */}
        <g fill={logoColor} opacity="0.95">
          <rect x="135" y="65" width="10" height="10" transform="rotate(15 135 65)" />
          <rect x="150" y="52" width="8" height="8" transform="rotate(45 150 52)" />
          <rect x="160" y="40" width="6" height="6" transform="rotate(30 160 40)" />
          <rect x="142" y="45" width="7" height="7" transform="rotate(10 142 45)" />
          <rect x="172" y="32" width="5" height="5" transform="rotate(20 172 32)" />
        </g>
      </svg>
      
      {showText && (
        <span
          className={`${dims.textClass} font-display italic tracking-wide transition-colors duration-300 font-bold`}
          style={{
            color: textColor,
            fontFamily: "Georgia, serif"
          }}
        >
          CAP AI
        </span>
      )}
    </div>
  );
}
