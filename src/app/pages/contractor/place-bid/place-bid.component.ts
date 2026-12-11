import { Component } from '@angular/core';
import { computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';
import { ProjectService } from '../../../services/project.service';
import { BidService } from '../../../services/bid.service';
import { SubNavComponent } from '../../../components/sub-nav/sub-nav.component';
import { InrPipe } from '../../../pipes/inr.pipe';

@Component({
  selector: 'app-place-bid',
  standalone: true,
  imports: [FormsModule, RouterLink, DecimalPipe, InrPipe, SubNavComponent],
  templateUrl: './place-bid.component.html',
  styleUrl: './place-bid.component.css'
})
export class PlaceBidComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private auth = inject(AuthService);
  private projects = inject(ProjectService);
  private bids = inject(BidService);

  private id = this.route.snapshot.paramMap.get('id') ?? '';
  project = computed(() => {
    const p = this.projects.byId(this.id);
    return p && p.status === 'OPEN' ? p : undefined;
  });
  existing = this.bids.find(this.id, this.auth.user()?.email ?? '');

  amount: number | null = this.existing?.amount ?? null;
  days: number | null = this.existing?.timelineDays ?? null;
  note = this.existing?.note ?? '';
  error = signal('');

  submit(): void {
    const p = this.project();
    const user = this.auth.user();
    if (!p || !user) return;
    if (!(Number(this.amount) > 0) || !(Number(this.days) > 0)) {
      this.error.set('Enter a bid amount and a timeline in days.');
      return;
    }
    if (Number(this.amount) > p.quotation) {
      this.error.set('Your bid cannot be higher than the builder quotation.');
      return;
    }
    this.bids.place(p.id, user, Number(this.amount), Number(this.days), this.note.trim());
    this.router.navigateByUrl('/contractor/my-bids');
  }
}
