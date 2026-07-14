import { Component, OnInit } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-app-layout',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app-layout.component.html',
  styleUrl: './app-layout.component.css',
})
export class AppLayoutComponent implements OnInit {
  activeTab = 'roster';

  constructor(
    private router: Router,
    protected auth: AuthService
  ) {}

  ngOnInit() {
    const segment = this.router.url.split('/').pop();
    if (segment && ['roster', 'calendario', 'mercado', 'sorteos'].includes(segment)) {
      this.activeTab = segment;
    }
  }

  navigate(tab: string) {
    this.activeTab = tab;
    this.router.navigate(['/app', tab]);
  }

  async signOut() {
    await this.auth.signOut();
    this.router.navigate(['/login']);
  }
}
