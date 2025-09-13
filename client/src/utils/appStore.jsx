import { configureStore } from "@reduxjs/toolkit";
import userReducer from './userSlice';
import adminReducer from './adminSlice'
const appStore = configureStore({
reducer:{
    user:userReducer,// use slice reducer
    admin:adminReducer
}
});
export default appStore;