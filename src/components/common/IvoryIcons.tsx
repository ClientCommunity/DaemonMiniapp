import React from 'react';

export const IvoryBuyOtpIcon: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    {/* SIM Card */}
    <path
      d="M11 8C11 6.89543 11.8954 6 13 6H25.1716C25.702 6 26.2107 6.21071 26.5858 6.58579L33.4142 13.4142C33.7893 13.7893 34 14.298 34 14.8284V36C34 37.1046 33.1046 38 32 38H13C11.8954 38 11 37.1046 11 36V8Z"
      fill="#A7F3D0"
      stroke="#14532D"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Gold SIM Chip */}
    <rect x="16" y="16" width="11" height="10" rx="2" fill="#FDE68A" stroke="#14532D" strokeWidth="1.75" />
    <path d="M16 21H27M21.5 16V26" stroke="#14532D" strokeWidth="1.5" />
    {/* OTP Speech Bubble */}
    <rect x="20" y="25" width="21" height="13" rx="6.5" fill="#FFFFFF" stroke="#14532D" strokeWidth="2" />
    <circle cx="26.5" cy="31.5" r="1.5" fill="#14532D" />
    <circle cx="30.5" cy="31.5" r="1.5" fill="#14532D" />
    <circle cx="34.5" cy="31.5" r="1.5" fill="#14532D" />
  </svg>
);

export const IvoryAccountsIcon: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    {/* Back Card */}
    <rect
      x="18"
      y="9"
      width="21"
      height="26"
      rx="4"
      transform="rotate(8 18 9)"
      fill="#DDD6FE"
      stroke="#312E81"
      strokeWidth="1.8"
    />
    {/* Front Card */}
    <rect x="9" y="11" width="23" height="28" rx="4" fill="#818CF8" stroke="#1E1B4B" strokeWidth="2" />
    {/* Avatar Silhouette */}
    <circle cx="20.5" cy="20" r="4" fill="#FFFFFF" />
    <path
      d="M14.5 30.5C14.5 27.4624 17.1863 25 20.5 25C23.8137 25 26.5 27.4624 26.5 30.5"
      stroke="#FFFFFF"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <path d="M14 34.5H27" stroke="#E0E7FF" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const IvorySmmBoostIcon: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    {/* Megaphone Body */}
    <path
      d="M9 22.5C9 20.8431 10.3431 19.5 12 19.5H17L28.5 13.5V31.5L17 25.5H12C10.3431 25.5 9 24.1569 9 22.5Z"
      fill="#FB923C"
      stroke="#431407"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Handle */}
    <path
      d="M14 25.5L16.5 34.5C16.7761 35.3284 17.5523 35.8875 18.4257 35.8875H19.5C20.3284 35.8875 21 35.2159 21 34.3875V27.6"
      fill="#FDBA74"
      stroke="#431407"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Growth Bars */}
    <rect x="32.5" y="23" width="3.5" height="9" rx="1.2" fill="#FB923C" stroke="#431407" strokeWidth="1.75" />
    <rect x="38.5" y="16" width="3.5" height="16" rx="1.2" fill="#FB923C" stroke="#431407" strokeWidth="1.75" />
  </svg>
);

export const IvoryDepositIcon: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    {/* Wallet Body */}
    <rect
      x="7"
      y="15"
      width="31"
      height="23"
      rx="4.5"
      fill="#A7F3D0"
      stroke="#14532D"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Wallet Clasp */}
    <path
      d="M27 23H38V31H27C24.7909 31 23 29.2091 23 27C23 24.7909 24.7909 23 27 23Z"
      fill="#34D399"
      stroke="#14532D"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <circle cx="27.5" cy="27" r="1.5" fill="#14532D" />
    {/* Gold Deposit Coin */}
    <circle cx="34" cy="14" r="7" fill="#FDE68A" stroke="#14532D" strokeWidth="2" />
    <path d="M34 11V17M31 14H37" stroke="#14532D" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const IvoryTransferIcon: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    {/* Top Right Arrow */}
    <path
      d="M10 15.5H29V11.2C29 10.3 30.1 9.8 30.8 10.4L38.5 17.2C39 17.6 39 18.4 38.5 18.8L30.8 25.6C30.1 26.2 29 25.7 29 24.8V20.5H10C8.9 20.5 8 19.6 8 18.5V17.5C8 16.4 8.9 15.5 10 15.5Z"
      fill="#C084FC"
      stroke="#3B0764"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Bottom Left Arrow */}
    <path
      d="M38 32.5H19V36.8C19 37.7 17.9 38.2 17.2 37.6L9.5 30.8C9 30.4 9 29.6 9.5 29.2L17.2 22.4C17.9 21.8 19 22.3 19 23.2V27.5H38C39.1 27.5 40 28.4 40 29.5V30.5C40 31.6 39.1 32.5 38 32.5Z"
      fill="#E9D5FF"
      stroke="#3B0764"
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </svg>
);
