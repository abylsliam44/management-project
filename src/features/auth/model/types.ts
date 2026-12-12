export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'member';
  position: string;
  avatarColor: string;
}
export interface Credentials {
  email: string;
  password: string;
}
export type ProfileUpdate = Partial<Pick<User, 'name' | 'email' | 'position'>>;
