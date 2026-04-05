import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-signup',
  standalone:true,
  imports:[FormsModule],
  templateUrl: './signup.html',
  styleUrls: ['./signup.css']
})
export class SignupComponent {

constructor(private router:Router){}

signup(form:any){

if(form.valid){

alert("Signup Successful")

this.router.navigate(['/login'])

}

}

}