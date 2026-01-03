import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class ProfileComponent implements OnInit {
  user: any = {
    name: '',
    email: '',
    avatar_path: '',
    role: '',
    created_at: null,
    two_factor_enabled: false // ✅ Domyślnie false, backend nadpisze
  };

  selectedFile: File | null = null;
  previewUrl: string | null = null;

  // Zmienne dla 2FA
  showSetup: boolean = false;
  showDisable: boolean = false;

  qrCodeUrl: string = '';
  tempSecret: string = '';
  verificationCode: string = '';
  disablePassword: string = '';

  constructor(private authService: AuthService) {}

  ngOnInit() {
    this.refreshUserData();
  }

  refreshUserData() {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      this.user = JSON.parse(userStr);

      // ✅ Używamy avatar_url z appends (jeśli jest), albo starej logiki
      if (this.user.avatar_url) {
         this.previewUrl = this.user.avatar_url;
      } else if (this.user.avatar_path) {
        this.previewUrl = this.user.avatar_path.startsWith('http')
          ? this.user.avatar_path
          : `http://127.0.0.1:8000/storage/${this.user.avatar_path}`;
      }
    }
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.previewUrl = e.target.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  onSubmit() {
    const formData = new FormData();
    formData.append('name', this.user.name);
    formData.append('email', this.user.email);
    if (this.selectedFile) {
      formData.append('avatar', this.selectedFile);
    }

    this.authService.updateProfile(formData).subscribe({
      next: (res) => {
        alert('Profil zaktualizowany!');
        localStorage.setItem('user', JSON.stringify(res.user));
        this.user = res.user;
        if (res.avatar_url) {
          this.previewUrl = res.avatar_url;
        }
      },
      error: (err) => {
        console.error(err);
        alert('Błąd aktualizacji. Sprawdź dane.');
      }
    });
  }

  // --- LOGIKA 2FA ---

  start2FASetup() {
    this.authService.generate2FA().subscribe({
      next: (res) => {
        this.qrCodeUrl = res.qr_code_url;
        this.tempSecret = res.secret;
        this.showSetup = true;
        this.showDisable = false;
        this.verificationCode = '';
      },
      error: (err) => {
        console.error(err);
        alert('Nie udało się wygenerować kodu QR.');
      }
    });
  }

  confirm2FA() {
    if (!this.verificationCode || this.verificationCode.length < 6) {
      alert('Wprowadź poprawny kod 6-cyfrowy.');
      return;
    }

    this.authService.enable2FA(this.verificationCode).subscribe({
      next: (res) => {
        alert('Sukces! 2FA jest teraz aktywne.');

        // Backend zwraca zaktualizowanego usera, który ma two_factor_enabled = true
        localStorage.setItem('user', JSON.stringify(res.user));
        this.user = res.user;

        this.showSetup = false;
        this.qrCodeUrl = '';
        this.tempSecret = '';
      },
      error: (err) => {
        console.error(err);
        alert(err.error?.message || 'Nieprawidłowy kod weryfikacyjny.');
      }
    });
  }

  initDisable2FA() {
    this.showDisable = true;
    this.showSetup = false;
    this.disablePassword = '';
  }

  performDisable2FA() {
    if (!this.disablePassword) {
      alert('Wprowadź hasło, aby potwierdzić.');
      return;
    }

    this.authService.disable2FA(this.disablePassword).subscribe({
      next: (res) => {
        alert('2FA zostało wyłączone.');
        localStorage.setItem('user', JSON.stringify(res.user));
        this.user = res.user;
        this.showDisable = false;
      },
      error: (err) => {
        console.error(err);
        alert(err.error?.message || 'Błąd podczas wyłączania 2FA (sprawdź hasło).');
      }
    });
  }

  cancel2FA() {
    this.showSetup = false;
    this.showDisable = false;
    this.qrCodeUrl = '';
  }
}
