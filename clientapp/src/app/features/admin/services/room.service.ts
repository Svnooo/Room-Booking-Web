import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class RoomService {

  private baseUrl = 'http://localhost:9000/api/rooms';

  constructor(private http: HttpClient) {}

  getRooms() {
    return this.http.get<any[]>(this.baseUrl);
  }

  createRoom(data: any) {
    return this.http.post(this.baseUrl, data);
  }

  updateRoom(id: number, data: any) {
    return this.http.put(`${this.baseUrl}/${id}`, data);
  }

  deleteRoom(id: number) {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
}