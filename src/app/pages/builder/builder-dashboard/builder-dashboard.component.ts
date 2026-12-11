import { DatePipe } from '@angular/common';
import { Component, ElementRef, ViewChild, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BuildingViewerComponent, Layers, ViewMode } from '../../../components/building-viewer/building-viewer.component';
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
  imports: [RouterLink, DatePipe, InrShortPipe, BuildingViewerComponent],
  templateUrl: './builder-dashboard.component.html',
  styleUrl: './builder-dashboard.component.css'
})
export class BuilderDashboardComponent {
  auth = inject(AuthService);
  private projects = inject(ProjectService);
  private bids = inject(BidService);

  @ViewChild('viewerCard') viewerCard?: ElementRef<HTMLElement>;

  mine = computed(() => this.projects.forBuilder(this.auth.user()?.email ?? ''));
  selectedId = signal<string | null>(null);
  selected = computed(() => {
    const list = this.mine();
    return list.find((p) => p.id === this.selectedId()) ?? list.find((p) => p.status !== 'COMPLETED') ?? list[0];
  });

  mode = signal<ViewMode>('realistic');
  layers = signal<Layers>({ architecture: true, structure: true, mep: false, site: true });
  readonly modes: { key: ViewMode; label: string }[] = [
    { key: 'realistic', label: 'Realistic' }, { key: 'wireframe', label: 'Wireframe' },
    { key: 'structural', label: 'Structural' }, { key: 'mep', label: 'MEP' }
  ];
  readonly layerList: { key: keyof Layers; label: string }[] = [
    { key: 'architecture', label: 'Architecture' }, { key: 'structure', label: 'Structure' },
    { key: 'mep', label: 'MEP' }, { key: 'site', label: 'Site & Landscape' }
  ];

  /** Settings for the 3D model. Falls back to a sample building until the builder uploads an elevation. */
  model = computed(() => {
    const m = this.selected()?.model;
    return {
      floors: m?.floors ?? 12, width: m?.width ?? 30, depth: m?.depth ?? 24, floorHeight: m?.floorHeight ?? 3.2,
      elevation: m?.elevationImage ?? null, custom: !!m?.elevationImage
    };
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

  // ---- actions
  setMode(m: ViewMode): void {
    this.mode.set(m);
    if (m === 'structural') this.layers.update((l) => ({ ...l, structure: true }));
    if (m === 'mep') this.layers.update((l) => ({ ...l, mep: true }));
  }
  toggle(key: keyof Layers): void {
    this.layers.update((l) => ({ ...l, [key]: !l[key] }));
  }
  fullscreen(): void {
    this.viewerCard?.nativeElement.requestFullscreen?.();
  }
}
