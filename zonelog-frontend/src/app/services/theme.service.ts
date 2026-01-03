import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  isDarkMode = signal<boolean>(true); // Domyślnie startujemy z TRUE (ciemny)

  constructor() {
    this.initTheme();
  }

  private initTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      this.setMode(savedTheme === 'dark');
    } else {
      // Jeśli brak zapisu, sprawdzamy preferencje systemowe
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
      this.setMode(prefersDark.matches);

      prefersDark.addEventListener('change', (e) => {
        if (!localStorage.getItem('theme')) {
          this.setMode(e.matches);
        }
      });
    }
  }

  toggleTheme() {
    const newMode = !this.isDarkMode();
    this.setMode(newMode);
    localStorage.setItem('theme', newMode ? 'dark' : 'light');
  }

  private setMode(isDark: boolean) {
    this.isDarkMode.set(isDark);
    const html = document.documentElement;

    if (isDark) {
      html.classList.remove('light-mode');
    } else {
      html.classList.add('light-mode');
    }
  }
}
