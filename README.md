### Zespół opracowujący projekt
* Jakub Czesnak
* Bartłomiej Bogdan
* Michał Dalewski
* Oscar Borowiec

**Link do repozytorium:**
https://github.com/jczesnak/ZoneLog

---

# Temat Projektu

**System ewidencji stref eksploracji oraz zarządzania logistyką wypraw (ZoneLog).**

### Opis Projektu

ZoneLog to zaawansowana aplikacja internetowa typu Full-Stack, stworzona z myślą o społeczności eksploratorów miejskich (urbex) oraz badaczy stref zamkniętych (tzw. "Stalkerów"). System pełni rolę cyfrowego centrum dowodzenia, umożliwiając katalogowanie odkrytych lokalizacji, dzielenie się dokumentacją fotograficzną i danymi GPS, a także zarządzanie zasobami sprzętowymi grupy.

Aplikacja wyróżnia się unikalnym interfejsem użytkownika, utrzymanym w stylistyce postapokaliptycznej/militarnej (ciemny motyw, surowe panele, akcenty zieleni terminalowej), co zwiększa immersję użytkownika.

### Użytkownik w aplikacji może:

* **Eksplorować:** Przeglądać publiczny katalog zweryfikowanych punktów obserwacyjnych z możliwością filtrowania i sortowania.
* **Raportować:** Dodawać własne odkrycia do bazy (zdjęcia, współrzędne geograficzne, opisy taktyczne).
* **Zarządzać:** Edytować i usuwać swoje zgłoszenia oraz śledzić ich status weryfikacji przez administrację.
* **Planować:** Rezerwować terminy dostępu do stref oraz wypożyczać niezbędny ekwipunek (np. liczniki Geigera, sprzęt wspinaczkowy).
* **Dokumentować:** Prowadzić "Dziennik Wypraw" – dodawać wpisy i notatki do konkretnych lokalizacji.
* **Monitorować:** Śledzić status swoich wypożyczeń w czasie rzeczywistym.

**Administrator systemu posiada dedykowany panel, w którym może:**

* Weryfikować nowe zgłoszenia lokalizacji (zatwierdzać lub odrzucać).
* Zarządzać bazą użytkowników i ich uprawnieniami.
* Zarządzać inwentarzem sprzętu (dodawanie, serwisowanie).
* Nadzorować obieg wypożyczeń i rezerwacji.
* Analizować statystyki systemu (popularność sprzętu, przyrost bazy danych).

### Kluczowe funkcjonalności:

1.  **System Autentykacji:** Bezpieczne logowanie, rejestracja oraz resetowanie hasła (JWT + Laravel Sanctum).
2.  **Interaktywny Katalog:** Prezentacja danych w formie kafelków z szybkim podglądem i zaawansowanym filtrowaniem.
3.  **Logistyka Wypraw:** Zintegrowany system rezerwacji łączący dostępność lokalizacji z dostępnością sprzętu w jednym formularzu.
4.  **Dzienniki Lokacji:** System komentarzy/logów pozwalający budować historię danej strefy przez społeczność.
5.  **Role i Uprawnienia:** Pełna separacja dostępu dla użytkowników i administratorów (Admin Guard).
6.  **Responsywność:** Interfejs dostosowany do urządzeń mobilnych (terenowych) i desktopowych.

### Narzędzia i technologie

**Backend (API):**
* **Framework:** Laravel 12.0 (PHP 8.2+)
* **Autentykacja:** Laravel Sanctum (Token based auth)
* **Baza Danych:** SQLite (Dev) / MySQL (Prod)
* **Narzędzia:** Composer, Artisan CLI

**Frontend (Klient):**
* **Framework:** Angular 21.0.0
* **Język:** TypeScript ~5.9
* **Stylowanie:** Tailwind CSS 4.1.17 (Utility-first CSS)
* **Bundler:** Vite
* **Biblioteki:** RxJS, PostCSS

---

# Uruchomienie aplikacji

Projekt składa się z dwóch niezależnych części: serwera API (Backend) oraz aplikacji klienckiej (Frontend). Należy uruchomić obie części równolegle.

### Krok 1: Uruchomienie Backendu (Laravel)

1.  Otwórz terminal i przejdź do katalogu `zonelog-backend`.
2.  Zainstaluj zależności PHP:
    ```bash
    composer install
    ```
3.  Skonfiguruj plik środowiskowy:
    * Windows: `copy .env.example .env`
    * Linux/Mac: `cp .env.example .env`
4.  Wygeneruj klucz szyfrowania aplikacji:
    ```bash
    php artisan key:generate
    ```
5.  Przygotuj bazę danych (dla SQLite):
    * Utwórz pusty plik `database.sqlite` w katalogu `database` (np. poleceniem `touch database/database.sqlite` lub ręcznie).
6.  Uruchom migracje (utworzenie tabel w bazie):
    ```bash
    php artisan migrate
    ```
7.  (Opcjonalnie) Wypełnij bazę danymi testowymi:
    ```bash
    php artisan db:seed
    ```
8.  Uruchom serwer lokalny:
    ```bash
    php artisan serve
    ```
    *API będzie dostępne pod adresem: http://127.0.0.1:8000*

### Krok 2: Uruchomienie Frontendu (Angular)

1.  Otwórz nowe okno terminala i przejdź do katalogu `zonelog-frontend`.
2.  Zainstaluj zależności Node.js:
    ```bash
    npm install
    ```
3.  Uruchom serwer deweloperski:
    ```bash
    ng serve
    ```
4.  Otwórz przeglądarkę pod adresem: `http://localhost:4200`

---

# Baza danych

Struktura bazy danych została zaprojektowana, aby obsłużyć relacje między użytkownikami, strefami, sprzętem i procesem rezerwacji.

**Główne tabele:**

* `users`: Przechowuje dane kont, hasła oraz role (user/admin).
* `locations`: Zawiera zgłoszone strefy (nazwa, opis, status weryfikacji, zdjęcie, geo-lokalizacja).
* `equipment`: Katalog sprzętu dostępnego do wypożyczenia (nazwa, waga, status: available/maintenance/rented).
* `loans`: Tabela łącząca wypożyczenia. Przechowuje ID użytkownika, ID zasobu (lokacji lub sprzętu), daty oraz status (pending, active, returned, rejected).
* `location_logs`: Dziennik wpisów (komentarzy) przypisanych do konkretnych stref.


---

# Opis Widoków

Poniżej znajduje się szczegółowy opis kluczowych ekranów aplikacji wraz z ich funkcjonalnościami, na podstawie analizy kodu źródłowego.

## 1. Strona Główna (Dashboard)

![Dashboard](Pasted%20image%2020260128204302.png)

**Plik:** `home.html`

Strona startowa pełni funkcję huba nawigacyjnego ("Centrum Dowodzenia"). Użytkownik ma dostęp do trzech głównych sekcji:
* **Lokalizacje:** Kafel z ikoną pinezki (📍), prowadzący do Katalogu Stref.
* **Magazyn:** Kafel z symbolem promieniowania (☢️), prowadzący do inwentarza sprzętu.
* **Dziennik:** Kafel informacyjny (📝) dotyczący raportów i logów.
Całość utrzymana jest w surowym stylu z wykorzystaniem paneli (`bg-zone-panel`) i obramowań reagujących na najechanie kursorem (`hover:border-zone-green`).

## 2. Katalog Stref (Catalog)

![Katalog](Pasted%20image%2020260128204318.png)

**Plik:** `catalog.html`

Publiczny rejestr zweryfikowanych punktów.
* **Wyszukiwanie i Sortowanie:** Górny panel umożliwia wpisanie frazy (nazwa/opis) oraz sortowanie wyników (Najnowsze, Najstarsze, A-Z, Z-A).
* **Prezentacja Danych:** Lokacje wyświetlane są w responsywnej siatce (`grid`). Każda karta zawiera zdjęcie (lub placeholder "BRAK OBRAZU"), nazwę, autora zgłoszenia oraz współrzędne LAT/LNG.
* **Szybki Podgląd:** Kliknięcie w kafel otwiera modal (okno dialogowe) z powiększonym zdjęciem, pełnym opisem taktycznym i przyciskiem przekierowującym do szczegółów.

## 3. Szczegóły Lokacji i Rezerwacja

![Szczegóły Lokacji](Pasted%20image%2020260128204826.png)

**Plik:** `location-details.html`

Najbardziej złożony widok, podzielony na sekcje:
* **Dane Obiektu (Lewa strona):** Wyświetla nazwę, duże zdjęcie, status dostępności oraz "Opis obiektu".
* **Panel Rezerwacji (Prawa strona):**
    * Formularz wyboru daty początkowej i końcowej.
    * **Dobór Sprzętu:** Lista checkboxów pozwalająca zarezerwować ekwipunek na tę samą wyprawę. Każda pozycja na liście pokazuje nazwę, wagę i status sprzętu.
    * Kalkulator czasu trwania wyprawy (liczba dni).
* **Dziennik Wypraw (Dół):** Sekcja społecznościowa. Użytkownicy mogą dodawać wpisy ("Raporty") dotyczące strefy. Autor wpisu ma możliwość jego usunięcia poprzez rozwijane menu kontekstowe.

## 4. Moje Strefy (Zarządzanie)

![Moje Strefy](Pasted%20image%2020260128205415.png)

**Plik:** `my-locations.html`

Panel do zarządzania własnymi zgłoszeniami.
* **Widok Tabelaryczny:** Dane prezentowane są w czytelnej tabeli.
* **Statusy Weryfikacji:** Kolorowe badge informują o stanie zgłoszenia:
    * Żółty: `OCZEKUJE` (New)
    * Zielony: `ZATWIERDZONA` (Approved)
    * Czerwony: `ODRZUCONA` (Rejected)
* **Interaktywne Zdjęcia:** Kliknięcie w miniaturę otwiera podgląd dowodu w pełnym rozmiarze.
* **Akcje:** Dedykowane przyciski do edycji (`routerLink`) oraz usuwania strefy.

## 5. Formularz Dodawania/Edycji

![Formularz](Pasted%20image%2020260128205203.png)

**Plik:** `location-form.html`

Formularz obsługujący zarówno tworzenie nowych stref, jak i edycję istniejących.
* **Pola:** Nazwa (Kryptonim), Opis (Raport), Szerokość (LAT), Długość (LNG).
* **Upload Plików:** Stylizowany przycisk "WYBIERZ PLIK" do przesyłania zdjęć.
* **Walidacja:** Formularz blokuje wysyłkę, jeśli wymagane pola są puste, wyświetlając komunikaty błędów na czerwono.

## 6. Moje Wypożyczenia

![Moje Wypożyczenia](Pasted%20image%2020260128205115.png)

**Plik:** `my-loans.html`

Historia i status rezerwacji użytkownika.
* **Karty Rezerwacji:** Każde wypożyczenie to osobny panel z kolorowym obramowaniem po lewej stronie, symbolizującym status (np. żółty dla "Pending", zielony dla "Active").
* **Informacje:** Karta zawiera nazwę zasobu, typ (Lokalizacja/Sprzęt), zakres dat oraz notatki użytkownika.
* **Anulowanie:** Jeśli status to "Pending", użytkownik widzi przycisk "ANULUJ WNIOSEK". Dla innych statusów akcje są zablokowane.

## 7. Panel Administratora - Statystyki

![Panel Administratora](Pasted%20image%2020260128204923.png)

**Plik:** `admin-stats.html`

Pulpit nawigacyjny dla administratora.
* **Karty Metryk:** Szybki podgląd liczby użytkowników, lokacji i całkowitego sprzętu w bazie.
* **Tabela Popularności:** Zestawienie "Najczęściej Wypożyczany Ekwipunek" ze zdjęciami i licznikami wypożyczeń, pozwalające analizować zapotrzebowanie na sprzęt.

---

# Prezentacja Trybu Dark-Mode

Aplikacja wykorzystuje `Tailwind CSS` z pełnym wsparciem dla trybu ciemnego (`dark:` classes). Interfejs automatycznie dostosowuje kolory paneli, tekstu i obramowań, zmieniając jasne tła (`bg-gray-100`) na ciemne, "stalkerskie" odcienie (`dark:bg-white/5`, `bg-zone-gray`).

![Dark Mode](Pasted%20image%2020260128205607.png)
