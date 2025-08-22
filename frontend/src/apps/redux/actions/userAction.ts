// userActions.ts
import { Dispatch } from "redux";
import ApiClient from "../../api/apiClient";
import { FilterItem } from "../../types/filter"

export const getUsers =
  (offset = 0, limit = 10, filters: FilterItem[] = []) =>
  async (dispatch: Dispatch) => {
    dispatch({ type: "GET_USERS_REQUEST" });
    try {
      const apiClient = new ApiClient();
      const data = await apiClient.getUsers(offset, limit, filters);
      dispatch({ type: "GET_USERS_SUCCESS", payload: data });
    } catch (error: any) {
      dispatch({ type: "GET_USERS_FAILURE", payload: error.message });
    }
  };