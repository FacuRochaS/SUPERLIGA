import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, Profile } from '../services/auth.service';

@Component({
  selector: 'app-profile-edit',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './profile-edit.component.html',
  styleUrl: './profile-edit.component.css',
})
export class ProfileEditComponent implements OnInit {
  profile: Profile | null = null;
  avatarUrl = '';
  loading = false;
  success = false;
  error = '';

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.profile = this.auth.profile();
    this.avatarUrl = this.profile?.avatar_url || '';
  }

  async save() {
    this.loading = true;
    this.error = '';
    this.success = false;

    try {
      await this.auth.updateProfile(this.avatarUrl.trim() || 'fondoPock.webp');
      this.profile = this.auth.profile();
      this.success = true;
    } catch (err: unknown) {
      this.error = err instanceof Error ? err.message : 'Error al guardar';
    } finally {
      this.loading = false;
    }
  }

  async signOut() {
    await this.auth.signOut();
    this.router.navigate(['/login']);
  }
}
