/** Launch flags. Operation 1 (21 Dec 2026): Nex is fully unmounted from the site; flip to true in Round 2 when the full Nex update ships. */
export const NEX_ENABLED = false;

/** Banking-app style status banner. Keep enabled: false when everything is operational; flip to true to announce maintenance or degraded features. */
export const STATUS_BANNER = {
  enabled: false,
  tone: 'amber' as 'amber' | 'coral' | 'teal',
  label: 'Service notice',
  message: 'Scheduled maintenance is underway on checkout. Direct inquiries are unaffected.',
};
