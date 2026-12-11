import { Injectable, inject, signal } from '@angular/core';
import { Bid } from '../models/bid.model';
import { CONTRACTOR_NAMES, CONTRACTOR_RATINGS, SEED_BIDS } from './demo-data';
import { ProjectService } from './project.service';
import { load, save, uid } from './storage';

const BIDS_KEY = 'buildbid_bids_v1';

@Injectable({ providedIn: 'root' })
export class BidService {
  private projects = inject(ProjectService);
  private _bids = signal<Bid[]>(load(BIDS_KEY, SEED_BIDS));

  readonly bids = this._bids.asReadonly();

  forProject(projectId: string): Bid[] {
    return this._bids().filter((b) => b.projectId === projectId);
  }
  forContractor(email: string): Bid[] {
    return this._bids().filter((b) => b.contractorEmail === email);
  }
  find(projectId: string, email: string): Bid | undefined {
    return this._bids().find((b) => b.projectId === projectId && b.contractorEmail === email);
  }
  countFor(projectId: string): number {
    return this.forProject(projectId).length;
  }

  /** Average review rating out of 5. 0 means no reviews yet. */
  ratingOf(email: string): number {
    return CONTRACTOR_RATINGS[email] ?? 0;
  }
  nameOf(email: string, fallback: string): string {
    return CONTRACTOR_NAMES[email] ?? fallback;
  }

  /** Create a bid, or update the contractor's existing pending bid. */
  place(projectId: string, who: { email: string; name: string }, amount: number, timelineDays: number, note: string): void {
    const existing = this.find(projectId, who.email);
    if (existing && existing.status === 'PENDING') {
      this.setBids(this._bids().map((b) => (b.id === existing.id ? { ...b, amount, timelineDays, note } : b)));
      return;
    }
    const bid: Bid = {
      id: uid(), projectId, contractorEmail: who.email, contractorName: this.nameOf(who.email, who.name),
      amount, timelineDays, note, status: 'PENDING', createdAt: new Date().toISOString()
    };
    this.setBids([bid, ...this._bids()]);
  }

  /** Admin picks the winner: that bid wins, the other bids for the project are rejected. */
  award(bidId: string): void {
    const winner = this._bids().find((b) => b.id === bidId);
    if (!winner) return;
    this.setBids(this._bids().map((b) => {
      if (b.projectId !== winner.projectId) return b;
      return { ...b, status: b.id === bidId ? 'WON' : 'REJECTED' };
    }));
    this.projects.assign(winner.projectId, winner.contractorEmail);
  }

  removeForProject(projectId: string): void {
    this.setBids(this._bids().filter((b) => b.projectId !== projectId));
  }

  private setBids(list: Bid[]): void {
    this._bids.set(list);
    save(BIDS_KEY, list);
  }
}
