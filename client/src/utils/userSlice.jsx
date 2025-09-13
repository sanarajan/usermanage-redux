import { createSlice } from "@reduxjs/toolkit";
const userSlice = createSlice({
     name:'users',
     initialState: {
        clientUser: []
    }
    ,
     reducers:{
        addUser:(state,action)=>{
            state.clientUser.push(action.payload)
        },
        clearUser:(state)=>{
            state.clientUser.length=0
        }
     }
})

export const {addUser,clearUser} = userSlice.actions;
export default userSlice.reducer;