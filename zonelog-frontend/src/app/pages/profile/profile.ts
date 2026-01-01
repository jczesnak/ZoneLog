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
  user: any = { name: '', email: '', avatar_path: '', role: '', created_at: null };
  selectedFile: File | null = null;
  previewUrl: string | null = null;

  constructor(private authService: AuthService) {}

  ngOnInit() {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      this.user = JSON.parse(userStr);
      
      if (this.user.avatar_path) {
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
        this.previewUrl = e.target.result;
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
}