import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EquipmentService } from '../../services/equipment.service';

@Component({
  selector: 'app-admin-equipment',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-equipment.html'
})
export class AdminEquipmentComponent implements OnInit {
  equipmentList: any[] = [];

  // --- ZMIENNE WZOROWANE NA ADMIN-USERS ---
  currentPage: number = 1;
  lastPage: number = 1;
  total: number = 0;
  searchTerm: string = '';
  sortBy: string = 'created_at';
  sortDir: string = 'desc';
  // ----------------------------------------

  // Zmienne do modala
  showAddModal = false;
  isEditing = false;
  editingId: number | null = null;

  newItem: { name: string; weight_kg: number | null; description: string } = {
    name: '',
    weight_kg: null,
    description: ''
  };

  selectedFile: File | null = null;
  selectedImage: string | null = null;
  currentEditingImagePath: string | null = null;
  removeImagePending = false;

  constructor(private equipmentService: EquipmentService) {}

  ngOnInit() {
    this.loadEquipment();
  }

  // ZMIENIONE: Pobieranie z parametrami
  loadEquipment() {
    this.equipmentService.getEquipment(this.currentPage, this.searchTerm, this.sortBy, this.sortDir).subscribe({
      next: (res: any) => {
        this.equipmentList = res.data;       // Dane
        this.currentPage = res.current_page; // Aktualna strona
        this.lastPage = res.last_page;       // Ostatnia strona
        this.total = res.total;              // Łącznie rekordów
      },
      error: (err) => console.error(err)
    });
  }

  // --- LOGIKA WYSZUKIWANIA I SORTOWANIA (JAK W USERS) ---

  onSearch() {
    this.currentPage = 1;
    this.loadEquipment();
  }

  onSort(column: string) {
    if (this.sortBy === column) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortDir = 'asc';
    }
    this.loadEquipment();
  }

  getSortIcon(column: string): string {
    if (this.sortBy !== column) return '';
    return this.sortDir === 'asc' ? '▲' : '▼';
  }

  changePage(newPage: number) {
    if (newPage >= 1 && newPage <= this.lastPage) {
      this.currentPage = newPage;
      this.loadEquipment();
    }
  }

  // -----------------------------------------------------

  // --- OBSŁUGA MODALA (Bez zmian logicznych, ale odświeżanie używa loadEquipment) ---

  openAddModal() {
    this.isEditing = false;
    this.editingId = null;
    this.newItem = { name: '', weight_kg: null, description: '' };
    this.selectedFile = null;
    this.currentEditingImagePath = null;
    this.removeImagePending = false;
    this.showAddModal = true;
  }

  openEditModal(item: any) {
    this.isEditing = true;
    this.editingId = item.id;
    this.newItem = {
      name: item.name,
      weight_kg: item.weight_kg,
      description: item.description
    };
    this.currentEditingImagePath = item.image_path;
    this.removeImagePending = false;
    this.selectedFile = null;
    this.showAddModal = true;
  }

  markImageForRemoval() {
    this.removeImagePending = true;
    this.selectedFile = null;
  }

  cancelImageRemoval() {
    this.removeImagePending = false;
  }

  closeAddModal() {
    this.showAddModal = false;
    this.selectedFile = null;
  }

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
    this.removeImagePending = false;
  }

  saveItem() {
    if (!this.newItem.name) {
      alert('Nazwa jest wymagana!');
      return;
    }

    const formData = new FormData();
    formData.append('name', this.newItem.name);

    if (this.newItem.description) {
        formData.append('description', this.newItem.description);
    } else {
        formData.append('description', '');
    }

    if (this.newItem.weight_kg !== null && this.newItem.weight_kg !== undefined) {
        formData.append('weight_kg', String(this.newItem.weight_kg));
    }

    if (this.removeImagePending) {
        formData.append('remove_image', '1');
    }

    if (this.selectedFile) {
        formData.append('image', this.selectedFile);
    }

    if (this.isEditing && this.editingId) {
      this.equipmentService.updateEquipment(this.editingId, formData).subscribe({
        next: (res) => {
          this.loadEquipment(); // Odśwież listę z serwera
          this.closeAddModal();
          alert('Zaktualizowano pomyślnie!');
        },
        error: (err) => {
          console.error(err);
          alert('Błąd edycji: ' + (err.error?.message || err.message));
        }
      });

    } else {
      this.equipmentService.createEquipment(formData).subscribe({
        next: (res) => {
          this.loadEquipment(); // Odśwież listę z serwera
          this.closeAddModal();
          alert('Sprzęt dodany pomyślnie!');
        },
        error: (err) => {
          console.error(err);
          alert('Błąd dodawania: ' + (err.error?.message || err.message));
        }
      });
    }
  }

  changeStatus(id: number, newStatus: string) {
    this.equipmentService.updateStatus(id, newStatus).subscribe({
      next: () => {
        // Tu możemy zaktualizować lokalnie, bo sortowanie się raczej nie zmienia od statusu
        const item = this.equipmentList.find(e => e.id === id);
        if (item) item.status = newStatus;
      },
      error: (err) => alert('Błąd zmiany statusu: ' + err.message)
    });
  }

  deleteEquipment(id: number) {
    if(confirm('Usunąć ten sprzęt z bazy? Operacja jest nieodwracalna.')) {
      this.equipmentService.deleteEquipment(id).subscribe({
        next: () => {
          this.loadEquipment(); // Odśwież listę, żeby zaktualizować paginację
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
