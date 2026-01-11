import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
// <--- DODAJ
import { AuthService } from '../../services/auth';
import { forkJoin } from 'rxjs'; // <--- WAŻNE: Do łączenia zapytań
import { LocationsService } from '../../services/locations.service';
import { EquipmentService } from '../../services/equipment.service';

@Component({
  selector: 'app-location-details',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './location-details.html',
})
export class LocationDetails implements OnInit {
  location: any = null;
  logs: any[] = [];
  currentUser: any = null;
  
  // Lista dostępnego sprzętu
  equipmentList: any[] = [];
  // ID zaznaczonych sprzętów
  selectedEquipmentIds: number[] = [];

  startDate: string = '';
  endDate: string = '';
  notes: string = '';
  durationDays: number = 0;
  minDate: string = '';

  newLogContent: string = '';
  activeMenuLogId: number | null = null;

  constructor(
    private route: ActivatedRoute,
    private locationsService: LocationsService,
    private equipmentService: EquipmentService, // <--- WSTRZYKNIJ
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
      this.loadEquipment(); // <--- POBIERZ SPRZĘT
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
      next: (res: any) => this.logs = res
    });
  }

  // POBIERANIE LISTY SPRZĘTU
  loadEquipment() {
    // Pobieramy pierwszą stronę, sortujemy po nazwie
    this.equipmentService.getEquipment(1, '', 'name', 'asc').subscribe({
      next: (res: any) => {
        const items = res.data ? res.data : res;
        
        // --- NAPRAWA: USUNIĘTO FILTR STATUSU ---
        // Przypisujemy wszystko jak leci, bo sprzęt nie ma statusu lub status jest nieistotny
        this.equipmentList = items; 
        
        console.log('Pobrany sprzęt:', this.equipmentList);
      },
      error: (err) => console.error('Błąd pobierania sprzętu', err)
    });
  }

  // Obsługa checkboxów
  toggleEquipment(id: number, event: any) {
    if (event.target.checked) {
      this.selectedEquipmentIds.push(id);
    } else {
      this.selectedEquipmentIds = this.selectedEquipmentIds.filter(x => x !== id);
    }
  }

  // ... (Logi methods: submitLog, toggleMenu, deleteLog bez zmian) ...

  submitLog() {
    // ... (twój stary kod) ...
    if (!this.newLogContent.trim()) return;
    const realId = this.location?.id || (this.location?.data && this.location.data.id);
    this.locationsService.addLocationLog(realId, this.newLogContent).subscribe({
        next: (newLog: any) => { this.logs.unshift(newLog); this.newLogContent = ''; }
    });
  }
  
  toggleMenu(id: number) { this.activeMenuLogId = this.activeMenuLogId === id ? null : id; }
  closeMenu() { this.activeMenuLogId = null; }
  deleteLog(id: number) { 
      // ... (twój stary kod) ...
      this.locationsService.deleteLocationLog(id).subscribe(() => {
          this.logs = this.logs.filter(l => l.id !== id);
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
    const locationId = this.location.id || (this.location.data && this.location.data.id);

    // 1. Przygotuj żądanie dla LOKACJI
    const requests = [];
    
    const locationPayload = {
      location_id: locationId,
      start_date: this.startDate,
      end_date: this.endDate,
      notes: this.notes
    };
    // Dodajemy request rezerwacji sali
    requests.push(this.locationsService.createLoan(locationPayload));

    // 2. Przygotuj żądania dla wybranego SPRZĘTU (jeśli zaznaczono)
    this.selectedEquipmentIds.forEach(eqId => {
      const equipmentPayload = {
        equipment_id: eqId,
        start_date: this.startDate,
        end_date: this.endDate,
        notes: `Dodatek do rezerwacji lokacji: ${this.location.name}`
      };
      
      // --- TU BYŁ BŁĄD ---
      // Zamiast this.equipmentService.getEquipment (które pobiera listę)
      // Używamy nowej metody rentEquipment (która rezerwuje)
      requests.push(this.equipmentService.rentEquipment(equipmentPayload)); 
    });

    // 3. Wyślij wszystko na raz
    forkJoin(requests).subscribe({
      next: (results) => {
        const count = results.length;
        if (count > 1) {
          alert(`Sukces! Zarezerwowano salę oraz ${count - 1} szt. sprzętu.`);
        } else {
          alert('Sala została zarezerwowana pomyślnie!');
        }
        this.router.navigate(['/my-loans']);
      },
      error: (err) => {
        console.error(err);
        if (err.status === 409) {
          alert('Wybrany termin jest zajęty dla sali lub jednego z wybranych sprzętów.');
        } else {
          alert('Wystąpił błąd podczas rezerwacji. Spróbuj ponownie.');
        }
      }
    });
  }
}