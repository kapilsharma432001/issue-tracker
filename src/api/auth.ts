import type { User } from "../session";

const API_URL = import.meta.env.VITE_API_URL;

export async function getCurrentUser(): Promise<User | null> {
    const response = await fetch(`${API_URL}/auth/me`, {
        credentials: "include"
    });

    if(response.status === 401){
        return null;
    }

    if(!response.ok){
        throw new Error("Failed to fetch current user");
    }

    return response.json();
}