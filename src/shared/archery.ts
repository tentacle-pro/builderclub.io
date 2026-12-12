import { event } from './event';

export const archery = {
  id: 'archery-workshop-20261219',
  title: '稳在 128',
  startsAt: '2026-12-19T14:00:00+08:00',
  venue: event.venue,
  registrationOpen: true,
  registrationClosesAt: '2026-12-19T12:00:00+08:00',
  capacity: null,
};

export const ageGroups = [
  { id: 'under-7', name: '6 岁及以下' },
  { id: '7-9', name: '7–9 岁' },
  { id: '10-12', name: '10–12 岁' },
  { id: '13-plus', name: '13 岁及以上' },
] as const;
