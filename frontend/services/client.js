const TOKEN_KEY = "kuboToken";

export const hasToken = () => Boolean(localStorage.getItem(TOKEN_KEY));
export const saveToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

/**
 * api
 * Calls the backend and returns the parsed JSON.
 * Adds the login token automatically.
 * Throws an Error whose message is the backend's { message }, so pages can show it directly.
 * error.status holds the HTTP status (401 = not signed in or expired).
 */
export async function api(path, { method = "GET", body } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";

  const token = localStorage.getItem(TOKEN_KEY);
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    if (res.status === 401) clearToken(); // token expired or invalid
    const error = new Error(data?.message || "Request failed.");
    error.status = res.status;
    throw error;
  }
  return data;
}

/**
 * signIn
 * Logs in and keeps the token only if the account type matches the page.
 * @param expectedType - "customer" or "merchant"
 * Returns: the user { _id, firstName, middleName, lastName, userType, email }.
 */
export async function signIn(email, password, expectedType) {
  const { token, user } = await api("/auth/login", {
    method: "POST",
    body: { email, password },
  });

  if (user.userType !== expectedType) {
    throw new Error(
      expectedType === "merchant"
        ? "Merchant account not found."
        : "Customer account not found."
    );
  }

  saveToken(token);
  return user;
}

/**
 * signUp
 * Creates a customer account. It does not keep the token, so the customer
 * signs in afterwards, like the current sign-up flow.
 * @param data - { firstName, middleName?, lastName, email, password }
 */
export async function signUp(data) {
  const { user } = await api("/auth/register", { method: "POST", body: data });
  return user;
}