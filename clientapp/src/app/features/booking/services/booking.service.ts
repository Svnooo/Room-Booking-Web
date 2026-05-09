import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';


// ✅ TYPE SAFE MODEL (WAJIB BIAR GAK ANY LAGI)
export interface Booking {
  id: number;
  userName: string;
  roomName: string;
  roomId: number;
  startTime: string;
  endTime: string;
  purpose: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
}


@Injectable({
  providedIn: 'root'
})
export class BookingService {

  private baseUrl = 'http://localhost:9000/api/bookings';

  constructor(private http: HttpClient) { }

  getBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(this.baseUrl);
  }


  getMyBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.baseUrl}/me`);
  }

  createBooking(data: {
    roomId: number;
    startTime: string;
    endTime: string;
    purpose: string;
  }): Observable<Booking> {
    return this.http.post<Booking>(this.baseUrl, data);
  }

  approveBooking(id: number): Observable<Booking> {
    return this.http.patch<Booking>(`${this.baseUrl}/${id}/approve`, {});
  }

  rejectBooking(id: number): Observable<Booking> {
    return this.http.patch<Booking>(`${this.baseUrl}/${id}/reject`, {});
  }

  updateBooking(id: number, data: {
    roomId: number;
    startTime: string;
    endTime: string;
    purpose: string;
  }): Observable<Booking> {
    return this.http.put<Booking>(`${this.baseUrl}/${id}`, data);
  }

  cancelBooking(id: number): Observable<Booking> {
    return this.http.delete<Booking>(`${this.baseUrl}/${id}`);
  }

}