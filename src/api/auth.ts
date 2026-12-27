import type { User } from "../session";

const API_URL = import.meta.env.VITE_API_URL;


export async function getCsrfToken(): Promise<string> {
  const response = await fetch(`${API_URL}/auth/csrf`, {
    credentials: "include"
  });

  if (!response.ok) {
    throw new Error("Could not get CSRF token");
  }

  const { csrf_token } = await response.json();
  return csrf_token;
}

export async function getCurrentUser(): Promise<User | null> {
  const response = await fetch(`${API_URL}/auth/me`, {
    credentials: "include",
  });

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Failed to fetch current user");
  }

  return response.json();
}

export async function login(email: string, password: string): Promise<User> {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  if (response.status === 401) {
    throw new Error("Invalid email or password");
  }

  if (!response.ok) {
    throw new Error("Login failed. Please try again.");
  }

  return response.json();
}

export async function logout(): Promise<void> {
  const csrf = await fetch(`${API_URL}/auth/csrf`, {
    credentials: "include"
  })

  if(csrf.status === 401){
    return;
  }

  if(!csrf.ok){
    throw new Error("Could not get CSRF token");
  }

  const { csrf_token } = await csrf.json();

  const response = await fetch(`${API_URL}/auth/logout`, {
    method: "POST",
    credentials: "include",
    headers: {
      "X-CSRF-Token": csrf_token
    }
  });

  if(!response.ok){
    throw new Error("Logout failed");
  }
}
