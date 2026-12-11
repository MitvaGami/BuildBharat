import { Component } from '@angular/core';
import { signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-contact-us',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './contact-us.component.html',
  styleUrl: './contact-us.component.css'
})
export class ContactUsComponent {
  name = '';
  email = '';
  message = '';
  sent = signal(false);

  submit(): void {
    // TODO: send to backend
    this.sent.set(true);
  }
}
