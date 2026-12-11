import { Component } from '@angular/core';
import { computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { AuthService } from '../../../services/auth.service';
import { ProjectService } from '../../../services/project.service';
import { BidService } from '../../../services/bid.service';
import { SubNavComponent } from '../../../components/sub-nav/sub-nav.component';
import { InrPipe } from '../../../pipes/inr.pipe';

@Component({
  selector: 'app-available-projects',
  standalone: true,
  imports: [RouterLink, DecimalPipe, InrPipe, SubNavComponent],
  templateUrl: './available-projects.component.html',
  styleUrl: './available-projects.component.css'
})
export class AvailableProjectsComponent {
  private auth = inject(AuthService);
  private projects = inject(ProjectService);
  private bids = inject(BidService);

  rows = computed(() => {
    const email = this.auth.user()?.email ?? '';
    return this.projects.openProjects().map((p) => ({ ...p, myBid: this.bids.find(p.id, email) }));
  });
}
