import { Component, OnInit } from '@angular/core';
import { TournamentService } from '../services/tournament.service';
import { AuthService } from '../services/auth.service';

interface TradeDisplay {
  id: number;
  estado: string;
  created_at: string;
  solicitante_id: string;
  receptor_id: string;
  pokemon_ofrecido_id: number;
  pokemon_solicitado_id: number;
  ofrecido: { id: number; name: string; sprite_url: string; tier: string } | null;
  solicitado: { id: number; name: string; sprite_url: string; tier: string } | null;
  solicitante: { id: string; nickname: string; avatar_url: string } | null;
  receptor: { id: string; nickname: string; avatar_url: string } | null;
  isSent: boolean;
}

@Component({
  selector: 'app-market',
  standalone: true,
  imports: [],
  templateUrl: './market.component.html',
  styleUrl: './market.component.css',
})
export class MarketComponent implements OnInit {
  activeTab: 'enviadas' | 'recibidas' = 'recibidas';
  enviadas: TradeDisplay[] = [];
  recibidas: TradeDisplay[] = [];
  loading = false;
  actionLoading: number | null = null;
  error = '';

  constructor(
    private tournament: TournamentService,
    protected auth: AuthService
  ) {}

  async ngOnInit() {
    await this.loadTrades();
  }

  private async loadTrades() {
    this.loading = true;
    this.error = '';
    try {
      const result = await this.tournament.obtenerIntercambios();
      this.enviadas = result.enviados;
      this.recibidas = result.recibidos;
    } catch (err: unknown) {
      this.error = err instanceof Error ? err.message : 'Error al cargar intercambios';
    } finally {
      this.loading = false;
    }
  }

  async aceptar(tradeId: number) {
    this.actionLoading = tradeId;
    this.error = '';
    try {
      await this.tournament.aceptarIntercambio(tradeId);
      await this.loadTrades();
    } catch (err: unknown) {
      this.error = err instanceof Error ? err.message : 'Error al aceptar';
    } finally {
      this.actionLoading = null;
    }
  }

  async rechazar(tradeId: number) {
    this.actionLoading = tradeId;
    this.error = '';
    try {
      await this.tournament.rechazarSolicitud(tradeId);
      await this.loadTrades();
    } catch (err: unknown) {
      this.error = err instanceof Error ? err.message : 'Error al rechazar';
    } finally {
      this.actionLoading = null;
    }
  }

  async cancelar(tradeId: number) {
    this.actionLoading = tradeId;
    this.error = '';
    try {
      await this.tournament.cancelarSolicitud(tradeId);
      await this.loadTrades();
    } catch (err: unknown) {
      this.error = err instanceof Error ? err.message : 'Error al cancelar';
    } finally {
      this.actionLoading = null;
    }
  }

  estadoLabel(estado: string): string {
    const map: Record<string, string> = {
      pendiente: 'Pendiente',
      aceptado: 'Aceptado',
      rechazado: 'Rechazado',
      cancelado: 'Cancelado',
    };
    return map[estado] || estado;
  }

  trackById(_: number, item: TradeDisplay) {
    return item.id;
  }
}
