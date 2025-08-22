import axios, { AxiosInstance } from "axios";
import { User } from "../types/user";
import { Store } from "../types/store";
import type { FilterItem } from "../types/filter";

export interface CreateUserDTO {
  name: string;
  email: string;
  address: string;
  password: string;
  role?: "admin" | "user" | "storeOwner";
}

export interface CreateStoreDTO {
  name: string;
  email: string;
  address: string;
  owner_email: string;
}

export interface UpdateUserDTO {
  name?: string;
  email?: string;
  address?: string;
  role?: string;
}

class ApiClient {
  private api: AxiosInstance;

  constructor() {
    const baseURL = process.env.REACT_APP_BASE_URL;
    console.log("Base URL:", baseURL);
    this.api = axios.create({
      baseURL,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });
  }

  async createUser(data: CreateUserDTO): Promise<User> {
    const response = await this.api.post<User>("/users/createUser", data);
    return response.data;
  }

  async loginUser(
    email: string,
    password: string
  ): Promise<{ token: string; user: User }> {
    const response = await this.api.post<{ token: string; user: User }>(
      "/users/login",
      {
        email,
        password,
      }
    );
    return response.data;
  }

  async getUsers(
    page = 1,
    limit = 10,
    filters: FilterItem[] = []
  ): Promise<{ users: any[]; pagination: any }> {
    const token = localStorage.getItem("token");
    const offset = (page - 1) * limit;

    const response = await this.api.post<{ users: any[]; pagination: any }>(
      "/users",
      { offset, limit, filters },
      { headers: { Authorization: token ? `Bearer ${token}` : "" } }
    );

    return response.data;
  }

  async searchUsers(query: string): Promise<User[]> {
    const response = await this.api.get<User[]>(`/users/search?query=${query}`);
    return response.data;
  }

  async deleteUser(id: number): Promise<{ message: string }> {
    const response = await this.api.delete<{ message: string }>(`/users/${id}`);
    return response.data;
  }

  async getUsersStats(): Promise<{
    totalUsers: number;
    totalStores: number;
    totalRatings: number;
  }> {
    const response = await this.api.get("/users/stats");
    return response.data;
  }

  async getCurrentUser(): Promise<User> {
    const response = await this.api.get<User>("/users/me");
    return response.data;
  }

  async getUserById(id: number): Promise<User> {
    const response = await this.api.get<User>(`/users/${id}`);
    return response.data;
  }

  async updateUserProfile(id: number, data: UpdateUserDTO): Promise<User> {
    const response = await this.api.put<User>(`/users/profile/${id}`, data);
    return response.data;
  }

  async updatePassword(
    id: number,
    currentPassword: string,
    newPassword: string
  ): Promise<{ message: string }> {
    const token = localStorage.getItem("token");

    const response = await this.api.put<{ message: string }>(
      `/users/password/${id}`,
      {
        currentPassword,
        newPassword,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  }

  async createStore(data: CreateStoreDTO): Promise<Store> {
    try {
      const response = await this.api.post("/store/create", data);
      return response.data.store;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || "Failed to create store");
    }
  }

  async getStores(
    page = 1,
    limit = 10,
    filters: FilterItem[] = []
  ): Promise<{ stores: any[]; pagination: any }> {
    const offset = (page - 1) * limit;

    const response = await this.api.post<{ stores: any[]; pagination: any }>(
      "/store",
      { offset, limit, filters }
    );

    return response.data;
  }

  async getRatings() {
    const token = localStorage.getItem("token");
    console.log("Token retrieved:", token);

    const res = await this.api.get("/ratings", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return res.data;
  }

  async getStoreRatings(
    storeId: number,
    params?: { page?: number; limit?: number }
  ) {
    const res = await this.api.get(`/ratings/store/${storeId}`, { params });
    return res.data;
  }

  async getStoreAverageRating(storeId: number) {
    const res = await this.api.get(`/ratings/store/${storeId}/average`);
    return res.data;
  }

  async getStoresAverageRatings(storeIds: number[]) {
    const res = await this.api.post(`/store/average-ratings`, { storeIds });
    return {
      stores: res.data.data,
      totalRatingsSum: res.data.total,
    };
  }

  async updateRating(storeId: string, rating: number) {
    const token = localStorage.getItem("token");
    console.log("Token being sent:", token);
    const res = await this.api.put(
      "/ratings/update",
      { storeId, rating },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return res.data;
  }
}

export default ApiClient;
