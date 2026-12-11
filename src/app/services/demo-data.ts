import { Project, ProjectUpdate } from '../models/project.model';
import { Bid } from '../models/bid.model';

/* Demo logins: builder@demo.com, ravi@contractor.com, meera@contractor.com, admin@demo.com */
export const DEMO_BUILDER = 'builder@demo.com';

export const CONTRACTOR_NAMES: Record<string, string> = {
  'ravi@contractor.com': 'Ravi Constructions',
  'meera@contractor.com': 'Meera Infra',
  'sunil@contractor.com': 'Sunil Builders'
};

/** Average review rating out of 5. Later this comes from builder reviews. */
export const CONTRACTOR_RATINGS: Record<string, number> = {
  'ravi@contractor.com': 4.6,
  'meera@contractor.com': 4.2,
  'sunil@contractor.com': 3.9
};

export const SEED_PROJECTS: Project[] = [
  {
    id: 'p1', builderEmail: DEMO_BUILDER, name: 'Skyline Heights', location: 'Hinjewadi, Pune',
    area: 120000, totalFlats: 96, quotation: 48000000, status: 'OPEN', percentComplete: 0,
    description: 'Two residential towers, 14 floors each, with podium parking.',
    createdAt: '2026-11-10T09:00:00.000Z'
  },
  {
    id: 'p2', builderEmail: DEMO_BUILDER, name: 'Green Valley Residency', location: 'Thane, Mumbai',
    area: 85000, totalFlats: 64, quotation: 32500000, status: 'OPEN', percentComplete: 0,
    description: 'Mid-rise apartment complex with garden and clubhouse.',
    createdAt: '2026-11-14T09:00:00.000Z'
  },
  {
    id: 'p3', builderEmail: DEMO_BUILDER, name: 'Palm Court Villas', location: 'Nashik',
    area: 40000, totalFlats: 24, quotation: 18000000, status: 'IN_PROGRESS', percentComplete: 45,
    assignedContractorEmail: 'ravi@contractor.com',
    description: 'Gated villa community with 24 independent homes.',
    createdAt: '2026-09-02T09:00:00.000Z'
  }
];

export const SEED_BIDS: Bid[] = [
  { id: 'b1', projectId: 'p1', contractorEmail: 'ravi@contractor.com', contractorName: 'Ravi Constructions', amount: 46500000, timelineDays: 540, note: 'Own crew and equipment, 15 similar towers delivered.', status: 'PENDING', createdAt: '2026-11-12T10:00:00.000Z' },
  { id: 'b2', projectId: 'p1', contractorEmail: 'meera@contractor.com', contractorName: 'Meera Infra', amount: 44800000, timelineDays: 600, note: 'Lowest price with phased handover.', status: 'PENDING', createdAt: '2026-11-13T10:00:00.000Z' },
  { id: 'b3', projectId: 'p1', contractorEmail: 'sunil@contractor.com', contractorName: 'Sunil Builders', amount: 47200000, timelineDays: 500, note: 'Fastest delivery with night shifts.', status: 'PENDING', createdAt: '2026-11-15T10:00:00.000Z' },
  { id: 'b4', projectId: 'p2', contractorEmail: 'meera@contractor.com', contractorName: 'Meera Infra', amount: 31000000, timelineDays: 480, note: '', status: 'PENDING', createdAt: '2026-11-16T10:00:00.000Z' },
  { id: 'b5', projectId: 'p2', contractorEmail: 'sunil@contractor.com', contractorName: 'Sunil Builders', amount: 30500000, timelineDays: 520, note: 'Includes landscaping.', status: 'PENDING', createdAt: '2026-11-17T10:00:00.000Z' },
  { id: 'b6', projectId: 'p3', contractorEmail: 'ravi@contractor.com', contractorName: 'Ravi Constructions', amount: 17200000, timelineDays: 300, note: '', status: 'WON', createdAt: '2026-09-05T10:00:00.000Z' }
];

export const SEED_UPDATES: ProjectUpdate[] = [
  { id: 'u1', projectId: 'p3', postedBy: 'ravi@contractor.com', message: 'Foundation and plinth work completed for all 24 villas.', percentComplete: 25, date: '2026-10-05T12:00:00.000Z' },
  { id: 'u2', projectId: 'p3', postedBy: 'ravi@contractor.com', message: 'Ground floor walls up for villas 1 to 12.', percentComplete: 45, date: '2026-11-18T12:00:00.000Z' }
];
