export const TRACK = ['pending', 'confirmed', 'in_progress', 'review', 'revisions', 'delivered', 'cancelled'] as const;
export type Track = (typeof TRACK)[number];
export const TRACK_LABEL: Record<string, string> = { pending: 'Pending', confirmed: 'Confirmed', in_progress: 'In progress', review: 'Review', revisions: 'Revisions', delivered: 'Delivered', cancelled: 'Cancelled' };
