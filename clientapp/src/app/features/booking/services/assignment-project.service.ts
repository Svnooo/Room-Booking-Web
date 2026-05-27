import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { AssignmentProject } from './assignment-project.model';

@Injectable({
  providedIn: 'root'
})
export class AssignmentProjectService {

  private apiUrl = 'http://localhost:9000/api/public/external-projects';

  constructor(private http: HttpClient) { }

  getExternalProjects(): Observable<AssignmentProject[]> {
    return this.http.get<AssignmentProject[]>(this.apiUrl).pipe(
      catchError(error => {
        console.error('Error fetching external assignment projects:', error);
        let errorMsg = 'Failed to load projects.';
        if (error.status === 0) {
          errorMsg = 'Could not connect to the Assignment Service. Please ensure the backend server is running and accessible.';
        } else if (error.status === 404) {
          errorMsg = 'The Assignment Service endpoint was not found on the server (404).';
        } else if (error.status === 403 || error.status === 401) {
          errorMsg = 'Access Denied: You are unauthorized to fetch Assignment Projects.';
        } else if (error.status >= 500) {
          errorMsg = 'Internal Server Error (500) from Assignment Service. Please check API server logs.';
        } else if (error.error && typeof error.error === 'string') {
          errorMsg = error.error;
        } else if (error.error && error.error.message) {
          errorMsg = error.error.message;
        } else if (error.message) {
          errorMsg = error.message;
        }
        return throwError(() => new Error(errorMsg));
      })
    );
  }
}
