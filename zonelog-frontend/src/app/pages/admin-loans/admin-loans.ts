import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LocationsService } from '../../services/locations.service';

@Component({
  selector: 'app-admin-loans',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-loans.html'
})
export class AdminLoansComponent implements OnInit {
  loans: any[] = [];
  loading: boolean = true;

  constructor(private service: LocationsService) {}

  ngOnInit() {
    this.loadLoans();
  }

  loadLoans() {
    this.service.getAllLoans().subscribe({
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

  updateStatus(id: number, status: string) {
    // Pokaż potwierdzenie przed odrzuceniem
    if (status === 'rejected' && !confirm('Czy na pewno chcesz ODRZUCIĆ ten wniosek?')) return;

    this.service.updateLoanStatus(id, status).subscribe({
      next: () => {
        // Zaktualizuj status lokalnie (bez odświeżania strony)
        const loan = this.loans.find(l => l.id === id);
        if (loan) loan.status = status;
      },
      error: () => alert('Błąd aktualizacji statusu.')
    });
  }
}