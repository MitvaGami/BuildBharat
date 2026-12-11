import { Component } from '@angular/core';
import { computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { AuthService } from '../../../services/auth.service';
import { ProjectService } from '../../../services/project.service';
import { BidService } from '../../../services/bid.service';
import { SubNavComponent } from '../../../components/sub-nav/sub-nav.component';
import { StatusBadgeComponent } from '../../../components/status-badge/status-badge.component';
import { InrPipe } from '../../../pipes/inr.pipe';

@Component({
  selector: 'app-my-bids',
  standalone: true,
  imports: [RouterLink, DatePipe, InrPipe, StatusBadgeComponent, SubNavComponent],
  templateUrl: './my-bids.component.html',
  styleUrl: './my-bids.component.css'
})
export class MyBidsComponent {
  private auth = inject(AuthService);
  private projects = inject(ProjectService);
  private bids = inject(BidService);

  rows = computed(() =>
    this.bids.forContractor(this.auth.user()?.email ?? '')
      .map((b) => ({ ...b, project: this.projects.byId(b.projectId) }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
}
