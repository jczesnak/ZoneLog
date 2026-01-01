import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LocationsService } from '../../services/locations.service';

@Component({
  selector: 'app-admin-locations',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-locations.html'
})
export class AdminLocationsComponent implements OnInit {
  locations: any[] = [];
  selectedImage: string | null = null; 

  constructor(private locationsService: LocationsService) {}

  ngOnInit() {
    this.loadLocations();
  }

  loadLocations() {
    this.locationsService.getAllLocations().subscribe({
      next: (res: any) => {
        this.locations = res.data;
      },
      error: (err) => console.error(err)
    });
  }

  changeStatus(id: number, newStatus: string) {
    this.locationsService.updateStatus(id, newStatus).subscribe({
      next: () => {
       
        const loc = this.locations.find(l => l.id === id);
        if (loc) loc.status = newStatus;
      },
      error: (err) => alert('Błąd zmiany statusu: ' + err.message)
    });
  }

  deleteLocation(id: number) {
    if(confirm('Usunąć ten obiekt z bazy?')) {
      this.locationsService.deleteLocation(id).subscribe({
        next: () => {
          this.locations = this.locations.filter(l => l.id !== id);
        },
        error: (err) => alert('Błąd: ' + err.message)
      });
    }
  }


  openImage(path: string) {
    if(path) this.selectedImage = 'http://127.0.0.1:8000/storage/' + path;
  }
  closeImage() {
    this.selectedImage = null;
  }
}