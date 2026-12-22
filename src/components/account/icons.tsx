import React from 'react';

const Svg: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 20 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

export const IcOverview = () => (
  <Svg>
    <path d="M4 10.5L12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5z" />
  </Svg>
);
export const IcOrders = () => (
  <Svg>
    <rect x="4" y="4" width="16" height="16" rx="3" />
    <path d="M8 9h8M8 12.5h8M8 16h5" />
  </Svg>
);
export const IcPackages = () => (
  <Svg>
    <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
    <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
  </Svg>
);
export const IcInvoices = () => (
  <Svg>
    <path d="M7 3h7l5 5v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
    <path d="M14 3v5h5M8 12h8M8 16h5" />
  </Svg>
);
export const IcMeetings = () => (
  <Svg>
    <path d="M8 3v3M16 3v3M5 8h14" />
    <rect x="4" y="5" width="16" height="16" rx="2" />
    <path d="M8 13h3v3H8z" />
  </Svg>
);
export const IcInbox = () => (
  <Svg>
    <path d="M5 6h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z" />
    <path d="M4 8l8 6 8-6" />
  </Svg>
);
export const IcFiles = () => (
  <Svg>
    <path d="M8 4h6l5 5v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
    <path d="M14 4v5h5M9 13h6M9 17h4" />
  </Svg>
);
export const IcProfile = () => (
  <Svg>
    <circle cx="12" cy="8" r="3.5" />
    <path d="M5.5 20a6.5 6.5 0 0 1 13 0" />
  </Svg>
);
export const IcBrief = () => (
  <Svg>
    <path d="M12 6v12M6 12h12" />
  </Svg>
);
export const IcSearch = () => (
  <Svg size={16}>
    <circle cx="11" cy="11" r="6" />
    <path d="M16 16l4 4" />
  </Svg>
);
export const IcChevron = () => (
  <Svg size={16}>
    <path d="M7 9l5 5 5-5" />
  </Svg>
);
export const IcFolder = () => (
  <Svg size={16}>
    <path d="M4 7h5l2 2h9v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7z" />
  </Svg>
);
export const IcGear = () => (
  <Svg size={18}>
    <circle cx="12" cy="12" r="3" />
    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
  </Svg>
);
export const IcMore = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
    <circle cx="6" cy="12" r="1.6" />
    <circle cx="12" cy="12" r="1.6" />
    <circle cx="18" cy="12" r="1.6" />
  </svg>
);
export const IcClose = () => (
  <Svg>
    <path d="M6 6l12 12M18 6L6 18" />
  </Svg>
);
export const IcAttach = () => (
  <Svg size={18}>
    <path d="M21.4 11.6l-8.5 8.5a6 6 0 0 1-8.5-8.5l8.5-8.5a4 4 0 0 1 5.7 5.7l-8.5 8.5a2 2 0 0 1-2.8-2.8l8.1-8.1" />
  </Svg>
);
export const IcMic = () => (
  <Svg size={18}>
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M6 11a6 6 0 0 0 12 0M12 17v4M8 21h8" />
  </Svg>
);
export const IcPlus = () => (
  <Svg size={18}>
    <path d="M12 6v12M6 12h12" />
  </Svg>
);
export const IcCheck = () => (
  <Svg size={18}>
    <path d="M5 12.5l4.2 4.2L19 7.5" />
  </Svg>
);
export const IcSendUp = () => (
  <Svg size={18}>
    <path d="M12 18V6M6.5 11.5L12 6l5.5 5.5" />
  </Svg>
);

export const NAV_ICONS = {
  overview: IcOverview,
  orders: IcOrders,
  packages: IcPackages,
  brief: IcBrief,
  invoices: IcInvoices,
  meetings: IcMeetings,
  inbox: IcInbox,
  files: IcFiles,
  profile: IcProfile,
} as const;
