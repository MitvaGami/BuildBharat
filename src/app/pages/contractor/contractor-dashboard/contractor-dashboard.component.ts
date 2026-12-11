import { DecimalPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { InrShortPipe } from '../../../pipes/inr-short.pipe';
import { AuthService } from '../../../services/auth.service';
import { BidService } from '../../../services/bid.service';
import { ProjectService } from '../../../services/project.service';

@Component({
  selector: 'app-contractor-dashboard',
  standalone: true,
  imports: [RouterLink, DecimalPipe, InrShortPipe],
  templateUrl: './contractor-dashboard.component.html',
  styleUrl: './contractor-dashboard.component.css'
})
export class ContractorDashboardComponent {
  private auth = inject(AuthService);
  private projects = inject(ProjectService);
  private bids = inject(BidService);

  private email = computed(() => this.auth.user()?.email ?? '');

  stats = computed(() => {
    const mine = this.bids.forContractor(this.email());
    return {
      open: this.projects.openProjects().length,
      bids: mine.length,
      pending: mine.filter((b) => b.status === 'PENDING').length,
      won: mine.filter((b) => b.status === 'WON').length
    };
  });

  /** Newest open projects first, with this contractor's bid if there is one. */
  recent = computed(() =>
    this.projects.openProjects()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 3)
      .map((p) => ({ ...p, myBid: this.bids.find(p.id, this.email()) })));

  assigned = computed(() => this.projects.assignedTo(this.email()));
}
