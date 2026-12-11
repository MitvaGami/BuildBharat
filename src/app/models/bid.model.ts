export type BidStatus = 'PENDING' | 'WON' | 'REJECTED';

export interface Bid {
  id: string;
  projectId: string;
  contractorEmail: string;
  contractorName: string;
  amount: number;               // INR
  timelineDays: number;
  note: string;
  status: BidStatus;
  createdAt: string;            // ISO date
}
