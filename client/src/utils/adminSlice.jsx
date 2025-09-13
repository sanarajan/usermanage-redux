import { createSlice } from "@reduxjs/toolkit";

const adminSlice = createSlice({
  name: "adminUser",
  initialState: {
    adminusers: [],
    originalUsers: []
  },
  reducers: {
    listUser: (state, action) => {
      if (Array.isArray(action.payload)) {
        state.adminusers.push(...action.payload); 
        state.originalUsers = action.payload; 
      } else {
        state.adminusers.push(action.payload); 
      }
    },
    clearUser: (state) => {
      state.adminusers = [];
    },
    updateUser: (state, action) => {
      const { id, updatedUser } = action.payload;
      const index = state.adminusers.findIndex((user) => user.id === id); 
      if (index !== -1) {
        state.adminusers[index] = { ...state.adminusers[index], ...updatedUser }; 
      }
    },
    deleteUser: (state, action) => {
      const { id } = action.payload;
      state.adminusers = state.adminusers.filter(user => user.id !== id);
    },
    filterUser: (state, action) => {
      const { searchTerm } = action.payload;
    
      const trimmedSearchTerm = searchTerm.trim();
    
      if (trimmedSearchTerm.length <= 1) {
        state.adminusers = [...state.originalUsers];
      } else {
        state.adminusers = state.originalUsers.filter(user =>
          user.name.toLowerCase().includes(trimmedSearchTerm.toLowerCase())
        );
      }
    
    }
  },
});

export const { listUser, clearUser,updateUser,deleteUser,filterUser } = adminSlice.actions;
export default adminSlice.reducer;
