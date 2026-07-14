import { Component, OnInit } from '@angular/core';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-roster',
  standalone: true,
  imports: [],
  templateUrl: './roster.component.html',
  styleUrl: './roster.component.css',
})
export class RosterComponent implements OnInit {
  participants: { name: string; photo: string }[] = [];
  currentUserNickname = '';
  currentUserPhoto = '';

  constructor(private auth: AuthService) {}

  async ngOnInit() {
    const profile = this.auth.profile();
    this.currentUserNickname = profile?.nickname || 'Tú';
    this.currentUserPhoto = profile?.avatar_url || 'fondoPock.webp';

    try {
      const profiles = await this.auth.getProfiles();
      this.participants = profiles.map(p => ({
        name: p.nickname,
        photo: p.avatar_url || 'fondoPock.webp',
      }));
    } catch {
      this.participants = [
        { name: 'Ash Ketchum', photo: 'https://i.pravatar.cc/150?u=ash' },
        { name: 'Misty', photo: 'https://i.pravatar.cc/150?u=misty' },
        { name: 'Brock', photo: 'https://i.pravatar.cc/150?u=brock' },
        { name: 'Gary Oak', photo: 'https://i.pravatar.cc/150?u=gary' },
        { name: 'Prof. Oak', photo: 'https://i.pravatar.cc/150?u=oak' },
        { name: 'Jessie', photo: 'https://i.pravatar.cc/150?u=jessie' },
        { name: 'James', photo: 'https://i.pravatar.cc/150?u=james' },
        { name: 'Meowth', photo: 'https://i.pravatar.cc/150?u=meowth' },
      ];
    }
  }
}
