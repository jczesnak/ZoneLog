import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; 
import { LocationsService } from '../../services/locations.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink], 
  templateUrl: './catalog.html'
})
export class CatalogComponent implements OnInit {
  locations: any[] = [];

  currentPage: number = 1;
  lastPage: number = 1;
  searchQuery: string = '';
  sortBy: string = 'newest';
  isLoading: boolean = false;

  selectedLocation: any = null;

  constructor(private locationsService: LocationsService) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.isLoading = true;
    this.locationsService.getPublicLocations(this.currentPage, this.searchQuery, this.sortBy)
      .subscribe({
        next: (res: any) => {
          this.locations = res.data;
          this.currentPage = res.current_page;
          this.lastPage = res.last_page;
          this.isLoading = false;
        },
        error: (err) => {
          console.error(err);
          this.isLoading = false;
        }
      });
  }

  onSearch() {
    this.currentPage = 1; 
    this.loadData();
  }

  onSortChange(event: any) {
    this.sortBy = event.target.value;
    this.currentPage = 1;
    this.loadData();
  }

  changePage(page: number) {
    if (page >= 1 && page <= this.lastPage) {
      this.currentPage = page;
      this.loadData();
      window.scrollTo(0,0); 
    }
  }
  openDetails(loc: any) {
    this.selectedLocation = loc;
  
    document.body.style.overflow = 'hidden';
  }

  closeDetails() {
    this.selectedLocation = null;
    
    document.body.style.overflow = 'auto';
  }
}