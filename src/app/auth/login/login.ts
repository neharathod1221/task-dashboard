import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {

  formSubmitted = false;
  isSignupOpen = false;

  constructor(private router: Router) {}

  // LOGIN FUNCTION
  login(form: NgForm) {
    console.log('Login clicked');
    this.formSubmitted = true;
    console.log('Form valid:', form.valid, 'Form invalid:', form.invalid);

    // If form invalid → show validation errors
    if (form.invalid) {
      console.log('Form is invalid, showing validation errors');
      form.control.markAllAsTouched();
      return;
    }
    
    console.log('Form is valid, proceeding with login');

    // Mock authentication
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('user', 'loggedIn');
    }

    alert('Login Successful');

    // Redirect to dashboard
    this.router.navigate(['/dashboard']);
  }

  // OPEN SIGNUP MODAL
  openSignup(): void {
    console.log('Opening signup modal');
    this.isSignupOpen = true;
  }

  // CLOSE SIGNUP MODAL
  closeSignup(): void {
    console.log('Closing signup modal');
    this.isSignupOpen = false;
  }

  // SIGNUP FUNCTION
  signup(form: NgForm): void {
    console.log('Signup submitted');
    console.log('Form valid:', form.valid, 'Form invalid:', form.invalid);

    if (form.invalid) {
      console.log('Signup form is invalid');
      form.control.markAllAsTouched();
      return;
    }

    console.log('Signup form is valid, creating account');

    // Store user data (mock - in real app, send to backend)
    const userData = {
      name: form.value.name,
      email: form.value.email,
      password: form.value.password
    };

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('user', JSON.stringify(userData));
    }

    alert('Registration Successful!\nYou can now login with your email and password.');

    form.reset();

    this.closeSignup();
  }

}