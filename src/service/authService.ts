import {api} from './api';

interface loginRequest{
    email:string;
    senha: string;
} 

interface LoginResponse {
    token: string;
    name: string;
}
export interface GoogleLoginRequest{
  idToken:string
} 

export function login(data:loginRequest) {
    return api.post<LoginResponse>("/login", data)
}
export function loginGoogle(data: GoogleLoginRequest){
  return api.post<string>("/login/google", data)
}