import { Component } from '@angular/core';
import { SubNavComponent } from '../../../components/sub-nav/sub-nav.component';

@Component({
  selector: 'app-builder-profile',
  standalone: true,
  imports: [SubNavComponent],
  templateUrl: './builder-profile.component.html',
  styleUrl: './builder-profile.component.css'
})
export class BuilderProfileComponent {
}
