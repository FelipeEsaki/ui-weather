import { Observable } from 'rxjs';

export interface ILoadingService {
  loading$: Observable<boolean>;

  loadingOn(): void;
  loadingOff(): void;
}
