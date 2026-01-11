import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EquipmentService {
  private apiUrl = 'http://127.0.0.1:8000/api/equipment';
  private loansUrl = 'http://127.0.0.1:8000/api/loans'; 

  constructor(private http: HttpClient) {}


  getEquipment(page: number = 1, search: string = '', sortBy: string = 'created_at', sortDir: string = 'desc'): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('sort_by', sortBy)
      .set('sort_dir', sortDir);

    if (search) {
      params = params.set('search', search);
    }

    return this.http.get<any>(this.apiUrl, { params });
  }

  getEquipmentById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  // --- DODAJ TĘ METODĘ (Naprawa błędu) ---
  rentEquipment(payload: { equipment_id: number, start_date: string, end_date: string, notes: string }): Observable<any> {
    return this.http.post<any>(this.loansUrl, payload);
  }
  // ---------------------------------------

  createEquipment(data: FormData): Observable<any> {
    return this.http.post<any>(this.apiUrl, data);
  }

  updateEquipment(id: number, data: FormData | any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${id}`, data);
  }

  updateStatus(id: number, status: string): Observable<any> {
    return this.http.patch<any>(`${this.apiUrl}/${id}/status`, { status });
  }

  deleteEquipment(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }
}