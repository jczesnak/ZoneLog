import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http'; // <--- WAŻNE: Dodano HttpParams
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EquipmentService {
  private apiUrl = 'http://127.0.0.1:8000/api/equipment';

  constructor(private http: HttpClient) {}

  // --- ZMODYFIKOWANA METODA DO POBIERANIA LISTY ---
  // Teraz obsługuje paginację, wyszukiwanie i sortowanie
  getEquipment(page: number = 1, search: string = '', sortBy: string = 'created_at', sortDir: string = 'desc'): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('sort_by', sortBy)
      .set('sort_dir', sortDir);

    // Dodajemy parametr search tylko jeśli coś wpisano
    if (search) {
      params = params.set('search', search);
    }

    return this.http.get<any>(this.apiUrl, { params });
  }

  // --- ZMIANA NAZWY: Pobieranie jednego elementu po ID ---
  getEquipmentById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  createEquipment(data: FormData): Observable<any> {
    return this.http.post<any>(this.apiUrl, data);
  }

  updateEquipment(id: number, data: FormData | any): Observable<any> {
    // Ważne: POST bez ?_method=PUT, żeby działało przesyłanie zdjęć
    return this.http.post<any>(`${this.apiUrl}/${id}`, data);
  }

  updateStatus(id: number, status: string): Observable<any> {
    return this.http.patch<any>(`${this.apiUrl}/${id}/status`, { status });
  }

  deleteEquipment(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }
}
