// What the server returns after login / register (UserDto)
export interface User {
  id: string;     // 9-digit ID
  name: string;
  role: string;   // 'Admin' or 'User'
}

// Body for POST api/users/login (LoginDto)
export interface LoginRequest {
  name: string;
  password: string;
}

// Body for POST api/users (RegisterDto)
export interface RegisterRequest {
  id: string;
  name: string;
  password: string;
}