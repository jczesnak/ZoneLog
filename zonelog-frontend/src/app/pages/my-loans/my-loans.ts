import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LocationsService } from '../../services/locations.service';
import { RouterModule } from '@angular/router'; 

@Component({
  selector: 'app-my-loans',
  standalone: true,
  imports: [CommonModule, RouterModule], 
  templateUrl: './my-loans.html'
})
export class MyLoansComponent implements OnInit {
  loans: any[] = [];
  loading: boolean = true; 

  constructor(private service: LocationsService) {}

  ngOnInit() {
    this.service.getMyLoans().subscribe({
      next: (res) => {
        this.loans = res;
        this.loading = false; 
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      }
    });
  }

  cancelLoan(id: number) {
    if(confirm('Czy na pewno chcesz anulować tę rezerwację?')) {
      this.service.deleteLoan(id).subscribe(() => {
        this.loans = this.loans.filter(l => l.id !== id);
      });
    }
  }
}