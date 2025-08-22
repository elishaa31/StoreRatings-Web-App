import { combineReducers } from "redux";
import { usersDataReducer } from "./userReducer";
import { storesDataReducer } from "./storeReducer";

const rootReducer = combineReducers({
    userData: usersDataReducer,
    storeData: storesDataReducer
})

export default rootReducer;