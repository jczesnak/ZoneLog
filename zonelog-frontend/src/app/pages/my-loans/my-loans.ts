import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LocationsService } from '../../services/locations.service';
import { RouterModule } from '@angular/router'; // Ważne dla routerLink

@Component({
  selector: 'app-my-loans',
  standalone: true,
  imports: [CommonModule, RouterModule], // Dodaj RouterModule
  templateUrl: './my-loans.html'
})
export class MyLoansComponent implements OnInit {
  loans: any[] = [];
  loading: boolean = true; // 👇 To jest ważne dla HTML

  constructor(private service: LocationsService) {}

  ngOnInit() {
    this.service.getMyLoans().subscribe({
      next: (res) => {
        this.loans = res;
        this.loading = false; // Wyłączamy loader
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