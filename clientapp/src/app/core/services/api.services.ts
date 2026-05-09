import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class ApiService {

    private baseUrl = 'http://localhost:9000/api';

    constructor(private http: HttpClient) { }

    get(url: string) {
        return this.http.get(`${this.baseUrl}/${url}`);
    }

    post(url: string, data: any) {
        return this.http.post(`${this.baseUrl}/${url}`, data);
    }
}