export interface User {
    key: number;
    id: number;
    name: string;
    email: string;
    address: string;
    role: "admin" | "user" | "store_owner";
    rating?: number;
}

export type UsersDataState = {
    loading: boolean,
    totalUsers: number,
    users: Record<number, User>,
    paginationMapping: Record<number, number>,
}

export interface CreateUserDTO {
    name: string;
    email: string;
    address: string;
    password: string;
    role?: "admin" | "user" | "storeOwner";
  }