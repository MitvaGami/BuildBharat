import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StatusBadgeComponent } from '../../../components/status-badge/status-badge.component';
import { ProjectStatus } from '../../../models/project.model';
import { InrPipe } from '../../../pipes/inr.pipe';
import { BidService } from '../../../services/bid.service';
import { ProjectService } from '../../../services/project.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink, InrPipe, StatusBadgeComponent],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent {
  private projects = inject(ProjectService);
  private bids = inject(BidService);

  search = signal('');
  status = signal<'ALL' | ProjectStatus>('ALL');
  readonly statuses: { value: 'ALL' | ProjectStatus; label: string }[] = [
    { value: 'ALL', label: 'All Status' },
    { value: 'OPEN', label: 'Open' },
    { value: 'ASSIGNED', label: 'Assigned' },
    { value: 'IN_PROGRESS', label: 'In Progress' },
    { value: 'COMPLETED', label: 'Completed' }
  ];

  /** Every project with its bid count and winning contractor. */
  private all = computed(() =>
    this.projects.projects().map((p) => ({
      ...p,
      bidCount: this.bids.countFor(p.id),
      contractor: p.assignedContractorEmail
        ? this.bids.nameOf(p.assignedContractorEmail, p.assignedContractorEmail)
        : 'Not assigned'
    })));

  stats = computed(() => {
    const r = this.all();
    return {
      total: r.length,
      awaiting: r.filter((p) => p.status === 'OPEN' && p.bidCount > 0).length,
      active: r.filter((p) => p.status === 'ASSIGNED' || p.status === 'IN_PROGRESS').length,
      bids: this.bids.bids().length
    };
  });

  rows = computed(() => {
    const q = this.search().trim().toLowerCase();
    const st = this.status();
    return this.all().filter((p) =>
      (st === 'ALL' || p.status === st) &&
      (!q || `${p.name} ${p.location} ${p.builderEmail}`.toLowerCase().includes(q)));
  });
}
