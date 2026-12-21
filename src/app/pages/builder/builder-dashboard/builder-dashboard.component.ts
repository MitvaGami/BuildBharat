import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StatusBadgeComponent } from '../../../components/status-badge/status-badge.component';
import { InrShortPipe } from '../../../pipes/inr-short.pipe';
import { AuthService } from '../../../services/auth.service';
import { BidService } from '../../../services/bid.service';
import { ProjectService } from '../../../services/project.service';

/** Construction stages and the percent range of each. */
const STAGES = [
  { name: 'Design & Planning', from: 0, to: 10 },
  { name: 'Foundation', from: 10, to: 30 },
  { name: 'Structure', from: 30, to: 65 },
  { name: 'Finishing', from: 65, to: 90 },
  { name: 'Handover', from: 90, to: 100 }
];
const DAY = 86400000;
const CIRCUMFERENCE = 2 * Math.PI * 54;

@Component({
  selector: 'app-builder-dashboard',
  standalone: true,
  imports: [RouterLink, DatePipe, DecimalPipe, InrShortPipe, StatusBadgeComponent],
  templateUrl: './builder-dashboard.component.html',
  styleUrl: './builder-dashboard.component.css'
})
export class BuilderDashboardComponent {
  auth = inject(AuthService);
  private projects = inject(ProjectService);
  private bids = inject(BidService);

  mine = computed(() => this.projects.forBuilder(this.auth.user()?.email ?? ''));
  selectedId = signal<string | null>(null);
  selected = computed(() => {
    const list = this.mine();
    return list.find((p) => p.id === this.selectedId()) ?? list.find((p) => p.status !== 'COMPLETED') ?? list[0];
  });

  // ---- top numbers
  stats = computed(() => {
    const mine = this.mine();
    const ids = new Set(mine.map((p) => p.id));
    const allBids = this.bids.bids().filter((b) => ids.has(b.projectId));
    const active = mine.filter((p) => p.status !== 'COMPLETED');
    return {
      active: active.length,
      openBids: allBids.filter((b) => b.status === 'PENDING').length,
      contractors: new Set(allBids.map((b) => b.contractorEmail)).size,
      avg: active.length ? Math.round(active.reduce((s, p) => s + p.percentComplete, 0) / active.length) : 0
    };
  });

  // ---- selected project details
  projectBids = computed(() => {
    const p = this.selected();
    if (!p) return [];
    return this.bids.forProject(p.id)
      .map((b) => ({ ...b, rating: this.bids.ratingOf(b.contractorEmail) }))
      .sort((a, b) => a.amount - b.amount);
  });
  winning = computed(() => this.projectBids().find((b) => b.status === 'WON'));

  stages = computed(() => {
    const pct = this.selected()?.percentComplete ?? 0;
    return STAGES.map((s) => ({ ...s, state: pct >= s.to ? 'done' : pct >= s.from ? 'current' : 'pending' }));
  });
  dash = computed(() => {
    const pct = this.selected()?.percentComplete ?? 0;
    return `${(pct / 100) * CIRCUMFERENCE} ${CIRCUMFERENCE}`;
  });

  timeline = computed(() => {
    const p = this.selected();
    if (!p) return null;
    const days = this.winning()?.timelineDays ?? 300;
    const start = new Date(p.createdAt);
    const end = new Date(start.getTime() + days * DAY);
    const today = Math.min(100, Math.max(0, ((Date.now() - start.getTime()) / (days * DAY)) * 100));
    return { start, end, today, rows: this.stages() };
  });

  /** Progress over time, drawn as an area chart from the contractor's updates. */
  chart = computed(() => {
    const p = this.selected();
    if (!p) return { line: '', area: '' };
    const pts = this.projects.updatesFor([p.id]).map((u) => ({ t: new Date(u.date).getTime(), v: u.percentComplete })).reverse();
    pts.unshift({ t: new Date(p.createdAt).getTime(), v: 0 });
    const t0 = pts[0].t, span = Math.max(1, pts[pts.length - 1].t - t0);
    const xy = pts.map((q) => `${Math.round(((q.t - t0) / span) * 300)} ${Math.round(86 - q.v * 0.78)}`);
    const line = pts.length > 1 ? 'M' + xy.join('L') : 'M0 86L300 86';
    return { line, area: `${line}L300 90L0 90Z` };
  });
}
