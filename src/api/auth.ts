import type { User } from "../types/user";

const API_URL = import.meta.env.VITE_API_URL;

export async function loginUser(
    email: string,
    password: string
): Promise<User> {
    const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-type": "application/json"
        },
    body: JSON.stringify({email, password})
    });

    if (response.status === 401){
        throw new Error("Invalid email or password");
    }

    if (!response.ok){
        throw new Error("Cound not log in");
    }

    return response.json();
}

export async function getCurrentUser(): Promise<User | null >{
    const response = await fetch(`${API_URL}/auth/me`, {
        credentials: "include",
        cache: "no-store"
    })

    if (response.status === 401){
        return null;
    }

    if (!response.ok){
        throw new Error("Could not verify session !");
    }

    return response.json()
}

export async function getCsrfToken(): Promise<string | null>{
    const response = await fetch(`${API_URL}/auth/csrf`, {
        credentials: "include"
    })

    if (response.status == 401){
        return null;
    }

    if(!response.ok){
        throw new Error("Could not get CSRF token");
    }

    const data = await response.json()

    return data.csrf_token;
}

export async function logoutUser(): Promise<void> {
    const csrfToken = await getCsrfToken();

    if(!csrfToken){
        return;
    }

    const response = await fetch(`${API_URL}/auth/logout`, {
        "method": "POST",
        credentials: "include",
        headers: {
            "X-CSRF-Token": csrfToken
        }
    });

    if(!response.ok){
        throw new Error("Could not log out");
    }
}

