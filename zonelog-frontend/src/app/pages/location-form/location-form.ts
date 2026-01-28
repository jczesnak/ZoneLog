import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LocationsService } from '../../services/locations.service';

@Component({
  selector: 'app-location-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './location-form.html',
  styleUrl: './location-form.css'
})
export class LocationFormComponent implements OnInit {
  form: FormGroup;
  isEditMode = false;
  locationId: number | null = null;
  selectedFile: File | null = null;

  errorMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private locationsService: LocationsService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.form = this.fb.group({
  name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
  description: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(500)]],
  
  
  latitude: ['', [
    Validators.required, 
    Validators.min(-90), 
    Validators.max(90)
  ]],
  longitude: ['', [
    Validators.required, 
    Validators.min(-180), 
    Validators.max(180)
  ]]
});
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.locationId = +id;
      this.loadData(this.locationId);
    }
  }

  loadData(id: number) {
    this.locationsService.getLocation(id).subscribe((res: any) => {
      this.form.patchValue(res.data);
    });
  }

  onFileSelect(event: any) {
    if (event.target.files.length > 0) {
      this.selectedFile = event.target.files[0];
    }
  }

  onSubmit() {
    if (this.form.invalid) return;

    const data = this.form.value;

    if (this.isEditMode && this.locationId) {
      this.locationsService.updateLocation(this.locationId, data, this.selectedFile || undefined)
        .subscribe(() => this.router.navigate(['/my-locations']));
    } else {
      this.locationsService.createLocation(data, this.selectedFile || undefined)
        .subscribe(() => this.router.navigate(['/my-locations']));
    }
  }
}