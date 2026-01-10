import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { LocationsService } from '../../services/locations.service';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-location-details',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './location-details.html',
  // styleUrl można pominąć, jeśli używamy tylko Tailwinda
})
export class LocationDetails implements OnInit {
  location: any = null;
  logs: any[] = [];
  currentUser: any = null;

  // Rezerwacja
  startDate: string = '';
  endDate: string = '';
  notes: string = '';
  durationDays: number = 0;
  minDate: string = '';

  // Logi
  newLogContent: string = '';

  // --- NOWE: ID loga, który ma otwarte menu (trzy kropki) ---
  activeMenuLogId: number | null = null;

  constructor(
    private route: ActivatedRoute,
    private locationsService: LocationsService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.minDate = new Date().toISOString().split('T')[0];
    this.currentUser = this.authService.getUser();

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadLocation(Number(id));
      this.loadLogs(Number(id));
    }
  }

  loadLocation(id: number) {
    this.locationsService.getLocation(id).subscribe({
      next: (res) => {
        this.location = res.data ? res.data : res;
      },
      error: (err) => console.error('Błąd pobierania lokacji:', err)
    });
  }

  loadLogs(id: number) {
    this.locationsService.getLocationLogs(id).subscribe({
      next: (res: any) => {
        this.logs = res;
      },
      error: (err) => console.error('Błąd logów:', err)
    });
  }

  submitLog() {
    if (!this.newLogContent.trim()) return;
    const realId = this.location?.id || (this.location?.data && this.location.data.id);
    if (!realId) return;

    this.locationsService.addLocationLog(realId, this.newLogContent).subscribe({
      next: (newLog: any) => {
        this.logs.unshift(newLog);
        this.newLogContent = '';
      },
      error: () => alert('Nie udało się dodać wpisu.')
    });
  }

  // --- NOWE: Zarządzanie menu trzech kropek ---
  toggleMenu(logId: number) {
    if (this.activeMenuLogId === logId) {
      this.activeMenuLogId = null; // Zamknij, jeśli kliknięto to samo
    } else {
      this.activeMenuLogId = logId; // Otwórz dla danego ID
    }
  }

  // Zamknij menu gdy klikniesz gdziekolwiek indziej (opcjonalne, można dodać backdrop w HTML)
  closeMenu() {
    this.activeMenuLogId = null;
  }

  deleteLog(logId: number) {
    if (!confirm('Potwierdź usunięcie wpisu. Operacja nieodwracalna.')) return;

    this.locationsService.deleteLocationLog(logId).subscribe({
      next: () => {
        // Usuń z widoku
        this.logs = this.logs.filter(log => log.id !== logId);
        this.activeMenuLogId = null; // Zamknij menu
      },
      error: () => alert('Błąd usuwania wpisu.')
    });
  }

  calculateDuration() {
    if (this.startDate && this.endDate) {
      const start = new Date(this.startDate);
      const end = new Date(this.endDate);
      const diffTime = end.getTime() - start.getTime();
      const diffDays = diffTime / (1000 * 3600 * 24);
      this.durationDays = diffDays > 0 ? Math.ceil(diffDays) : 0;
    } else {
      this.durationDays = 0;
    }
  }

  submitReservation() {
    if (!this.location) return;
    const realId = this.location.id || (this.location.data && this.location.data.id);
    const payload = {
      location_id: realId,
      start_date: this.startDate,
      end_date: this.endDate,
      notes: this.notes
    };

    this.locationsService.createReservation(payload).subscribe({
      next: () => {
        alert('Rezerwacja zakończona sukcesem!');
        this.router.navigate(['/my-locations']);
      },
      error: (err) => {
        if (err.status === 409) alert('Termin zajęty!');
        else alert('Błąd rezerwacji.');
      }
    });
  }
}
