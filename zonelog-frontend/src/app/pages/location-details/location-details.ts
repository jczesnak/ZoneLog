import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common'; // Potrzebne do *ngIf
import { FormsModule } from '@angular/forms';   // Potrzebne do formularzy [(ngModel)]
import { ActivatedRoute, Router } from '@angular/router';
import { LocationsService } from '../../services/locations.service';

@Component({
  selector: 'app-location-details',
  standalone: true,
  imports: [CommonModule, FormsModule], // <--- WAŻNE: Dodaliśmy moduły
  templateUrl: './location-details.html',
  styleUrl: './location-details.css',
})
export class LocationDetails implements OnInit {
  location: any = null;

  // Dane formularza
  startDate: string = '';
  endDate: string = '';
  notes: string = '';

  // Wyniki obliczeń
  durationDays: number = 0;
  minDate: string = '';

  constructor(
    private route: ActivatedRoute,
    private locationsService: LocationsService,
    private router: Router
  ) {}

  ngOnInit() {
    // Ustawiamy dzisiejszą datę jako minimum (nie można rezerwować wstecz)
    this.minDate = new Date().toISOString().split('T')[0];

    // Pobieramy ID z adresu URL (np. /locations/5)
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadLocation(Number(id));
    }
  }

  loadLocation(id: number) {
    this.locationsService.getLocation(id).subscribe({
      next: (res) => {
        this.location = res;
      },
      error: (err) => {
        console.error('Błąd pobierania lokacji:', err);
        // Opcjonalnie: przekieruj jeśli nie znaleziono
        // this.router.navigate(['/my-locations']);
      }
    });
  }

  // Funkcja obliczająca czas trwania (ilość dni)
  calculateDuration() {
    if (this.startDate && this.endDate) {
      const start = new Date(this.startDate);
      const end = new Date(this.endDate);

      // Różnica w milisekundach
      const diffTime = end.getTime() - start.getTime();
      
      // Przeliczenie na dni (1000ms * 60s * 60min * 24h)
      const diffDays = diffTime / (1000 * 3600 * 24);

      // Wynik musi być dodatni. Math.ceil zaokrągla w górę.
      this.durationDays = diffDays > 0 ? Math.ceil(diffDays) : 0;
    } else {
      this.durationDays = 0;
    }
  }

 submitReservation() {
  if (!this.location) return;

  // 👇 DIAGNOSTYKA: Zobaczmy w konsoli przeglądarki, co to za obiekt
  console.log('MOJA LOKACJA:', this.location);
  console.log('CZY MAMY ID?:', this.location.id);

  // Zabezpieczenie: Jeśli ID jest w polu 'data' (częste w Laravelu)
  const realId = this.location.id || (this.location.data && this.location.data.id);

  if (!realId) {
    alert('BŁĄD KRYTYCZNY: Nie znaleziono ID lokacji. Sprawdź konsolę (F12).');
    return;
  }

  const payload = {
    location_id: realId, // Używamy znalezionego ID
    start_date: this.startDate,
    end_date: this.endDate,
    notes: this.notes
  };
  
  console.log('WYSYŁAM DO SERWERA:', payload); // Zobacz co leci

  this.locationsService.createReservation(payload).subscribe({
    next: () => {
      alert('Rezerwacja zakończona sukcesem!');
      this.router.navigate(['/my-locations']);
    },
    error: (err) => {
      console.error('Błąd serwera:', err);
      if (err.status === 422) {
         // Wyświetl konkretne błędy walidacji
         console.log(err.error.errors);
         alert('Błąd danych: ' + err.error.message);
      } else if (err.status === 409) {
        alert('Ten termin jest już zajęty!');
      } else {
        alert('Wystąpił błąd rezerwacji.');
      }
    }
  });
}
}