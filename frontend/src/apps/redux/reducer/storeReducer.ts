import { UnknownAction } from "redux";
import { Store, StoresDataState } from "../../types/store";
import storeActionTypes from "../actionTypes/storeActionTypes";
import { PaginatedResponse } from "../../types/pagination";

export const storesDataReducer = (
  state: StoresDataState = { loading: false, totalStores: 0, stores: {}, paginationMapping: {} },
  action: UnknownAction
): StoresDataState => {
  switch (action.type) {
    case storeActionTypes.GET_STORES_SUCCEEDED:
      if (action.payload) {
        let storesDataState: StoresDataState = {
          loading: state.loading,
          totalStores: state.totalStores,
          stores: { ...state.stores },
          paginationMapping: { ...state.paginationMapping },
        };

        let payload = action.payload as PaginatedResponse<Store>;
        const offset = payload.offset;

        if (payload.offset === 0) {
          storesDataState.stores = {};
          storesDataState.paginationMapping = {};
        }

        let stores = payload.results;
        for (let i = 0; i < stores.length; i++) {
          if (stores[i]?.id) {
            stores[i].key = stores[i].id;
            storesDataState.stores[stores[i].id] = stores[i];
            storesDataState.paginationMapping[offset + i] = stores[i].id;
          }
        }

        return { ...storesDataState, loading: false, totalStores: payload.total };
      }
      return state;

    case storeActionTypes.GET_STORES_REQUESTED:
      return {
        totalStores: state.totalStores,
        stores: { ...state.stores },
        paginationMapping: { ...state.paginationMapping },
        loading: true,
      };

    case storeActionTypes.GET_STORES_FAILED:
      return {
        totalStores: state.totalStores,
        stores: { ...state.stores },
        paginationMapping: { ...state.paginationMapping },
        loading: false,
      };

    case storeActionTypes.CREATE_STORE_SUCCEEDED:
      if (action.payload) {
        const nextState: StoresDataState = {
          loading: state.loading,
          totalStores: state.totalStores,
          stores: { ...state.stores },
          paginationMapping: { ...state.paginationMapping },
        };

        let payload = action.payload as Store;
        payload.key = payload.id;
        nextState.stores[payload.id] = payload;
        nextState.totalStores += 1;
        return nextState;
      }
      return state;

    case storeActionTypes.UPDATE_STORE_SUCCEEDED:
      if (action.payload) {
        const nextState: StoresDataState = {
          loading: state.loading,
          totalStores: state.totalStores,
          stores: { ...state.stores },
          paginationMapping: { ...state.paginationMapping },
        };

        let payload = action.payload as Store;
        payload.key = payload.id;
        nextState.stores[payload.id] = payload;
        return nextState;
      }
      return state;

    case storeActionTypes.DELETE_STORE_SUCCEEDED:
      if (action.payload) {
        const nextState: StoresDataState = {
          loading: state.loading,
          totalStores: state.totalStores,
          stores: { ...state.stores },
          paginationMapping: { ...state.paginationMapping },
        };

        Reflect.deleteProperty(nextState.stores, action.payload as number);
        nextState.totalStores -= 1;
        return nextState;
      }
      return state;

    default:
      return state;
  }
};
