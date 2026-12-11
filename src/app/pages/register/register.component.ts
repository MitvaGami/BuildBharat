import { Component } from '@angular/core';
import { inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {
  private route = inject(ActivatedRoute);

  role: 'BUILDER' | 'CONTRACTOR' =
    this.route.snapshot.queryParamMap.get('role') === 'CONTRACTOR' ? 'CONTRACTOR' : 'BUILDER';
  name = '';
  email = '';
  password = '';
  done = signal(false);

  submit(): void {
    if (!this.name || !this.email || !this.password) return;
    // TODO: call backend to create the account
    this.done.set(true);
  }
}
