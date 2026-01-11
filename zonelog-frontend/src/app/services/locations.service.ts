import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LocationsService {
  private apiUrl = 'http://127.0.0.1:8000/api';

  constructor(private http: HttpClient) { }

  getMyLocations(): Observable<any> {
    return this.http.get(`${this.apiUrl}/my-locations`);
  }

  getLocation(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/locations/${id}`);
  }

  createLocation(data: any, file?: File): Observable<any> {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('description', data.description);
    if (data.latitude) formData.append('latitude', data.latitude);
    if (data.longitude) formData.append('longitude', data.longitude);
    if (file) formData.append('image', file);
    return this.http.post(`${this.apiUrl}/locations`, formData);
  }

  updateLocation(id: number, data: any, file?: File): Observable<any> {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('description', data.description);
    if (data.latitude) formData.append('latitude', data.latitude);
    if (data.longitude) formData.append('longitude', data.longitude);
    if (file) formData.append('image', file);
    return this.http.post(`${this.apiUrl}/locations/${id}`, formData);
  }

  deleteLocation(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/locations/${id}`);
  }

  updateStatus(id: number, status: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/locations/${id}/status`, { status });
  }

  getAllLocations(): Observable<any> {
    return this.http.get(`${this.apiUrl}/locations`);
  }

  getPublicLocations(page: number = 1, search: string = '', sort: string = 'newest'): Observable<any> {
    let url = `${this.apiUrl}/public/locations?page=${page}&sort=${sort}`;
    if (search) url += `&search=${search}`;
    return this.http.get(url);
  }

  createReservation(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/reservations`, data);
  }

  getLocationLogs(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/locations/${id}/logs`);
  }

  addLocationLog(id: number, content: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/locations/${id}/logs`, { content });
  }

  // usuwanie logu
  deleteLocationLog(logId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/logs/${logId}`);
  }
  createLoan(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/loans`, data);
  }

  getMyLoans(): Observable<any> {
    return this.http.get(`${this.apiUrl}/loans`);
  }

  deleteLoan(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/loans/${id}`);
  }

  // Admin
  getAllLoans(): Observable<any> {
    return this.http.get(`${this.apiUrl}/admin/loans`);
  }

  updateLoanStatus(id: number, status: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/admin/loans/${id}/status`, { status });
  }
}
