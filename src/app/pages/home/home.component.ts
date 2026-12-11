import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CitySkylineComponent } from '../../components/city-skyline/city-skyline.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, CitySkylineComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
}
