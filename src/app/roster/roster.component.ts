import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

interface Participant {
  id: string;
  name: string;
  photo: string;
}

@Component({
  selector: 'app-roster',
  standalone: true,
  imports: [],
  templateUrl: './roster.component.html',
  styleUrl: './roster.component.css',
})
export class RosterComponent implements OnInit {
  participants: Participant[] = [];
  currentUserId = '';
  currentUserNickname = '';
  currentUserPhoto = '';

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  async ngOnInit() {
    const profile = this.auth.profile();
    this.currentUserId = profile?.id || '';
    this.currentUserNickname = profile?.nickname || 'Tú';
    this.currentUserPhoto = profile?.avatar_url || 'fondoPock.webp';

    try {
      const profiles = await this.auth.getProfiles();
      this.participants = profiles.map(p => ({
        id: p.id,
        name: p.nickname,
        photo: p.avatar_url || 'fondoPock.webp',
      }));
    } catch {
      this.participants = [
        { id: 'mock-1', name: 'Ash Ketchum', photo: 'https://i.pravatar.cc/150?u=ash' },
        { id: 'mock-2', name: 'Misty', photo: 'https://i.pravatar.cc/150?u=misty' },
        { id: 'mock-3', name: 'Brock', photo: 'https://i.pravatar.cc/150?u=brock' },
        { id: 'mock-4', name: 'Gary Oak', photo: 'https://i.pravatar.cc/150?u=gary' },
        { id: 'mock-5', name: 'Prof. Oak', photo: 'https://i.pravatar.cc/150?u=oak' },
        { id: 'mock-6', name: 'Jessie', photo: 'https://i.pravatar.cc/150?u=jessie' },
        { id: 'mock-7', name: 'James', photo: 'https://i.pravatar.cc/150?u=james' },
        { id: 'mock-8', name: 'Meowth', photo: 'https://i.pravatar.cc/150?u=meowth' },
      ];
    }
  }

  goToProfile(id: string) {
    this.router.navigate(['/app', 'roster', id]);
  }
}
