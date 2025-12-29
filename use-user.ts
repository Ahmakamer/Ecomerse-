import useSWR from "swr";
import type { User, InsertUser } from "db/schema";

type LoginCredentials = {
  username: string;
  password: string;
};

export function useUser() {
  const { data, error, mutate } = useSWR<User, Error>("/api/user", {
    revalidateOnFocus: false,
  });

  return {
    user: data,
    isLoading: !error && !data,
    error,
    login: async (credentials: LoginCredentials) => {
      const res = await handleRequest("/login", "POST", credentials);
      mutate();
      return res;
    },
    logout: async () => {
      const res = await handleRequest("/logout", "POST");
      mutate(undefined);
      return res;
    },
    register: async (user: InsertUser) => {
      const res = await handleRequest("/register", "POST", user);
      mutate();
      return res;
    },
  };
}

type RequestResult =
  | {
      ok: true;
      user?: User;
    }
  | {
      ok: false;
      message: string;
    };

async function handleRequest(
  url: string,
  method: string,
  body?: LoginCredentials | InsertUser
): Promise<RequestResult> {
  try {
    const response = await fetch(url, {
      method,
      credentials: 'include',
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    const data = await response.json();
    
    if (!response.ok) {
      return { 
        ok: false, 
        message: data.message || 'Authentication failed' 
      };
    }

    return { ok: true, user: data.user };
  } catch (e: any) {
    console.error('Request error:', e);
    return { 
      ok: false, 
      message: e instanceof Error ? e.message : 'Network error occurred' 
    };
  }
}
