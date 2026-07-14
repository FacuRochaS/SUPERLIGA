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

  private validTabs = ['roster', 'pokedex', 'mi-bolsa', 'mercado'];

  constructor(
    private router: Router,
    protected auth: AuthService
  ) {}

  ngOnInit() {
    const url = this.router.url;
    const match = this.validTabs.find(t => url.includes('/app/' + t));
    if (match) {
      this.activeTab = match;
    }
  }

  navigate(tab: string) {
    this.activeTab = tab;
    this.router.navigate(['/app', tab]);
  }

  goProfile() {
    this.router.navigate(['/app', 'perfil', 'editar']);
  }

  async signOut() {
    await this.auth.signOut();
    this.router.navigate(['/login']);
  }
}
