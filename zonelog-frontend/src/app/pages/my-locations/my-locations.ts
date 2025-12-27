import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LocationsService } from '../../services/locations.service';

@Component({
  selector: 'app-my-locations',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './my-locations.html',
  styleUrl: './my-locations.css'
})
export class MyLocationsComponent implements OnInit {
  locations: any[] = [];
  isLoading = true;

  selectedImage: string | null = null;

  constructor(private locationsService: LocationsService) {}

  ngOnInit() {
    this.locationsService.getMyLocations().subscribe({
      next: (res: any) => {
        this.locations = res.data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
      }
    });
  }

  deleteLocation(id: number) {
    if(confirm('Na pewno usunąć?')) {
      this.locationsService.deleteLocation(id).subscribe(() => {
        this.locations = this.locations.filter(l => l.id !== id);
      });
    }
  }
openImage(path: string) {
    if (path) {
      this.selectedImage = 'http://127.0.0.1:8000/storage/' + path;
    }
  }

  closeImage() {
    this.selectedImage = null;
  }
  
}