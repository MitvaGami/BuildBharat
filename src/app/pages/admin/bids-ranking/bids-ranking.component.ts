import { Component } from '@angular/core';
import { computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProjectService } from '../../../services/project.service';
import { BidService } from '../../../services/bid.service';
import { StatusBadgeComponent } from '../../../components/status-badge/status-badge.component';
import { InrPipe } from '../../../pipes/inr.pipe';

@Component({
  selector: 'app-bids-ranking',
  standalone: true,
  imports: [FormsModule, RouterLink, InrPipe, StatusBadgeComponent],
  templateUrl: './bids-ranking.component.html',
  styleUrl: './bids-ranking.component.css'
})
export class BidsRankingComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private projects = inject(ProjectService);
  private bids = inject(BidService);

  private id = this.route.snapshot.paramMap.get('id') ?? '';
  project = computed(() => this.projects.byId(this.id));
  sort = signal<'amount' | 'rating' | 'days'>('amount');

  rows = computed(() => {
    const quotation = this.project()?.quotation ?? 0;
    const list = this.bids.forProject(this.id).map((b) => ({
      ...b,
      rating: this.bids.ratingOf(b.contractorEmail),
      saving: quotation ? Math.round(((quotation - b.amount) / quotation) * 1000) / 10 : 0
    }));
    const key = this.sort();
    return list.sort((a, b) =>
      key === 'amount' ? a.amount - b.amount
      : key === 'rating' ? b.rating - a.rating
      : a.timelineDays - b.timelineDays);
  });

  lowestId = computed(() => [...this.rows()].sort((a, b) => a.amount - b.amount)[0]?.id);
  topRatedId = computed(() => [...this.rows()].sort((a, b) => b.rating - a.rating)[0]?.id);
  fastestId = computed(() => [...this.rows()].sort((a, b) => a.timelineDays - b.timelineDays)[0]?.id);

  assign(b: { id: string; contractorName: string }): void {
    const name = this.project()?.name ?? 'this project';
    if (confirm(`Assign ${b.contractorName} to ${name}? All other bids will be rejected.`)) {
      this.bids.award(b.id);
      this.router.navigateByUrl('/admin/dashboard');
    }
  }
}
