import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-locked-feature',
  standalone: true,
  imports: [],
  templateUrl: './locked-feature.component.html',
  styleUrl: './locked-feature.component.css',
})
export class LockedFeatureComponent {
  sectionName = '';

  constructor(private route: ActivatedRoute) {
    this.sectionName = this.route.snapshot.data['section'] || 'Sección';
  }
}
