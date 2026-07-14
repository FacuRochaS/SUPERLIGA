import { Component, OnInit, OnDestroy, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('videoPlayer') videoPlayer!: ElementRef<HTMLVideoElement>;

  overlayFade = false;
  showTitle = false;
  showAuth = false;

  nickname = '';
  avatarUrl = '';
  loading = false;
  error = '';

  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  ngAfterViewInit() {
    this.initVideo();
  }

  private initVideo() {
    const el = this.videoPlayer?.nativeElement;
    if (!el) return;
    el.muted = true;
    (el as any).playsInline = true;
    el.play().catch(() => {
      const unlock = () => { el.play(); document.removeEventListener('touchstart', unlock); };
      document.addEventListener('touchstart', unlock, { once: true });
    });
  }

  ngOnInit() {
    this.timers.push(setTimeout(() => this.overlayFade = true, 4000));
    this.timers.push(setTimeout(() => this.showTitle = true, 6000));
    this.timers.push(setTimeout(() => this.showAuth = true, 8000));
  }

  ngOnDestroy() {
    this.timers.forEach(t => clearTimeout(t));
  }

  async onSubmit() {
    this.loading = true;
    this.error = '';

    try {
      await this.auth.ingresarAlTorneo(
        this.nickname.trim(),
        this.avatarUrl.trim() || 'fondoPock.webp'
      );
      this.router.navigate(['/app', 'roster']);
    } catch (err: unknown) {
      this.error = err instanceof Error ? err.message : 'Error al iniciar sesión';
    } finally {
      this.loading = false;
    }
  }
}
