import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../services/auth/auth.service';
import { BehaviorSubject, finalize, Subject, tap } from 'rxjs';

type AuthMode = 'register' | 'login';

@Component({
  selector: 'app-auth-modal',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './auth-modal.component.html',
  styleUrl: './auth-modal.component.scss'
})
export class AuthModalComponent implements OnInit, OnDestroy {
  @Output() loggedIn = new EventEmitter<void>();
  private _favorites = new BehaviorSubject<any>(null);
  favorites$ = this._favorites.asObservable()
  loading: boolean = false;

  form!: FormGroup;
  mode: AuthMode = 'register';

  private readonly _destroy$ = new Subject<void>();
  

  constructor(
    private readonly _fb: FormBuilder,
    private readonly _authService: AuthService,
    private readonly _toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.form = this._fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  ngOnDestroy(): void {
    this._destroy$.next()
    this._destroy$.complete()
  }

  toggleMode(): void {
    this.mode = this.mode === 'register' ? 'login' : 'register';
  }

  submit(): void {
    if (this.form.invalid) return;

    this.loading = true;

    const { email, password } = this.form.value;

    const req$ = this.mode === 'login'
      ? this._authService.login(email, password)
      : this._authService.register(email, password);

    req$
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: (res) => {
          if (res) {
            this._toastr.success('Login realizado com sucesso!')
          }
          this.loggedIn.emit()
        },
        error: (err) => {
          switch (err.status) {
            case 401:
              return this._toastr.error("Email ou senha incorreto")  
            case 500:
              return this._toastr.error("Não foi possível conectar ao servidor")
            default:
              break
          }
          return this._toastr.error(err?.error?.message)
        }
    });
  }
}
