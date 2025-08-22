import { Dispatch } from "redux";
import ApiClient from "../../api/apiClient";
import { FilterItem } from "../../types/filter"

export const getStores =
  (offset = 0, limit = 10, filters: FilterItem[] = []) =>
  async (dispatch: Dispatch) => {
    dispatch({ type: "GET_STORES_REQUEST" });
    try {
      const apiClient = new ApiClient();
      const data = await apiClient.getStores(offset, limit, filters);
      dispatch({ type: "GET_STORES_SUCCESS", payload: data });
    } catch (error: any) {
      dispatch({ type: "GET_STORES_FAILURE", payload: error.message });
    }
  };