import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { IssueFilter } from "../types/issue";

interface PreferencesState {
    filter: IssueFilter;
}

const initialState: PreferencesState = {
    filter: "all"
}


const preferencesSlice = createSlice({
    name: "preferences",

    initialState,
    
    // these functions define how a piece of state can change
    reducers: {

        // change the selected filter
        setFilter(state, action: PayloadAction<IssueFilter>){
            state.filter = action.payload;
        },

        // reset the selected filter
        resetFilter(state){
            state.filter = "all";
        }
    }
});

export const {setFilter, resetFilter} = preferencesSlice.actions;
export default preferencesSlice.reducer;