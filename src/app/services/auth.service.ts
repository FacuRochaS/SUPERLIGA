import { Injectable, signal, computed } from '@angular/core';
import { createClient, SupabaseClient, User, type AuthChangeEvent, type Session } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';

export interface Profile {
  id: string;
  nickname: string;
  avatar_url: string | null;
  created_at: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly supabase: SupabaseClient;

  readonly #user = signal<User | null>(null);
  readonly #profile = signal<Profile | null>(null);
  readonly #ready = signal(false);

  readonly currentUser = this.#user.asReadonly();
  readonly profile = this.#profile.asReadonly();
  readonly ready = this.#ready.asReadonly();
  readonly isAuthenticated = computed(() => this.#user() !== null);

  constructor() {
    this.supabase = createClient(environment.supabaseUrl, environment.supabaseAnonKey);

    this.supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
      this.#user.set(session?.user ?? null);
      if (session?.user) {
        this.#loadProfile(session.user.id);
      } else {
        this.#profile.set(null);
      }
    });
  }

  async initialize(): Promise<void> {
    const { data: { session } } = await this.supabase.auth.getSession();
    this.#user.set(session?.user ?? null);
    if (session?.user) {
      await this.#loadProfile(session.user.id);
    }
    this.#ready.set(true);
  }

  async login(nickname: string) {
    const email = `${nickname.toLowerCase().replace(/\s/g, '')}@superliga.local`;
    const password = 'SuperLigaPassword123!';

    const { data, error } = await this.supabase.auth.signInWithPassword({ email, password });

    if (error) throw error;

    this.#user.set(data.user);
    if (data.user) {
      await this.#loadProfile(data.user.id);
    }
    return data;
  }

  async register(nickname: string, avatarUrl: string) {
    const email = `${nickname.toLowerCase().replace(/\s/g, '')}@superliga.local`;
    const password = 'SuperLigaPassword123!';

    const { data: signUp, error: signUpError } = await this.supabase.auth.signUp({
      email,
      password,
    });

    if (signUpError) throw signUpError;
    if (!signUp.user) throw new Error('No se pudo crear el usuario');

    const { error: profileError } = await this.supabase.from('profiles').insert({
      id: signUp.user.id,
      nickname,
      avatar_url: avatarUrl,
    });

    if (profileError) throw profileError;

    this.#user.set(signUp.user);
    await this.#loadProfile(signUp.user.id);
    return signUp;
  }

  async updateProfile(avatarUrl: string) {
    const user = this.#user();
    if (!user) throw new Error('No hay usuario autenticado');

    const { error } = await this.supabase
      .from('profiles')
      .update({ avatar_url: avatarUrl })
      .eq('id', user.id);

    if (error) throw error;
    await this.#loadProfile(user.id);
  }

  async getProfiles(): Promise<Profile[]> {
    const { data, error } = await this.supabase
      .from('profiles')
      .select('id, nickname, avatar_url, created_at')
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data ?? [];
  }

  async getProfileById(id: string): Promise<Profile | null> {
    const { data, error } = await this.supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single<Profile>();
    if (error) return null;
    return data ?? null;
  }

  async signOut() {
    await this.supabase.auth.signOut();
    this.#user.set(null);
    this.#profile.set(null);
  }

  async #loadProfile(userId: string): Promise<void> {
    const { data } = await this.supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single<Profile>();
    this.#profile.set(data ?? null);
  }
}
