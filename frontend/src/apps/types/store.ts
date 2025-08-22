export interface Store {
    key: number;
    id: number;
    name: string;
    email: string;
    address: string;
    role: "admin" | "user" | "store_owner";
    rating?: number;
}

export type StoresDataState = {
    loading: boolean,
    totalStores: number,
    stores: Record<number, Store>,
    paginationMapping: Record<number, number>,
}

export interface CreateStoreDTO {
    name: string;
    email: string;
    address: string;
    owner_email: string;
  }