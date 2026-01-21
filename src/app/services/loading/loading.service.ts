import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ILoadingService } from '../../interfaces/loading.service.interface';

@Injectable({
  providedIn: 'root'
})
export class LoadingService implements ILoadingService {

  constructor() { }

  private loadingSubject = new BehaviorSubject<boolean>(false);

  loading$ = this.loadingSubject.asObservable();

  loadingOn() {
    this.loadingSubject.next(true);
  }

  loadingOff() {
    this.loadingSubject.next(false);
  }
}
