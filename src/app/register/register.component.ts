import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  nickname = '';
  avatarUrl = '';
  loading = false;
  error = '';

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  async onSubmit() {
    this.loading = true;
    this.error = '';

    try {
      await this.auth.register(
        this.nickname.trim(),
        this.avatarUrl.trim() || 'fondoPock.webp'
      );
      this.router.navigate(['/app', 'roster']);
    } catch (err: unknown) {
      this.error = err instanceof Error ? err.message : 'Error al registrarse';
    } finally {
      this.loading = false;
    }
  }
}
