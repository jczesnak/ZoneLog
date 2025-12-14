import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../services/user';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule], // Importy modułów
  templateUrl: './admin-users.html',
  styleUrl: './admin-users.css'
})
export class AdminUsersComponent implements OnInit {
  users: any[] = [];
  
  // Zmienne do paginacji
  currentPage: number = 1;
  lastPage: number = 1;
  total: number = 0;
  
  // Zmienna do wyszukiwarki
  searchTerm: string = '';

  // Zmienne do edycji (Modal)
  isEditing: boolean = false;
  editData: any = { id: 0, name: '', email: '', role: 'user' };


  sortBy: string = 'created_at';
  sortDir: string = 'desc';

  constructor(private userService: UserService) {}

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.userService.getUsers(this.currentPage, this.searchTerm, this.sortBy, this.sortDir).subscribe({
      next: (res: any) => {
        this.users = res.data;
        this.currentPage = res.current_page;
        this.lastPage = res.last_page;
        this.total = res.total;
      },
      error: (err) => {
        console.error('Błąd pobierania użytkowników:', err);
      }
    });
  }


  onSort(column: string) {
    if (this.sortBy === column) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortDir = 'asc';
    }
    this.loadUsers();
  }

  getSortIcon(column: string): string {
    if (this.sortBy !== column) return ''; 
    return this.sortDir === 'asc' ? '▲' : '▼';
  }

  onSearch() {
    this.currentPage = 1; 
    this.loadUsers();
  }

  changePage(newPage: number) {
    if (newPage >= 1 && newPage <= this.lastPage) {
      this.currentPage = newPage;
      this.loadUsers();
    }
  }

  deleteUser(id: number) {
    if(confirm('Czy na pewno chcesz usunąć tego użytkownika? Operacja jest nieodwracalna.')) {
      this.userService.deleteUser(id).subscribe({
        next: () => {
          this.loadUsers(); // Odśwież listę po usunięciu
          alert('Użytkownik usunięty.');
        },
        error: (err) => {
          alert('Nie udało się usunąć użytkownika.');
          console.error(err);
        }
      });
    }
  }

  
  openEditModal(user: any) {
    this.editData = { ...user };
    this.isEditing = true;
  }

  closeEditModal() {
    this.isEditing = false;
  }

  saveUser() {
    this.userService.updateUser(this.editData.id, this.editData).subscribe({
      next: () => {
        alert('Dane zaktualizowane pomyślnie.');
        this.isEditing = false; 
        this.loadUsers(); 
      },
      error: (err) => {
        console.error(err);
        alert('Błąd aktualizacji. Sprawdź czy podany email nie jest już zajęty.');
      }
    });
  }
}