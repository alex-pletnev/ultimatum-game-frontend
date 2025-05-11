// src/services/tokenService.ts

export const TOKEN_KEY = 'ug_jwt';
export const USER_ID_KEY = 'ug_uid';

export const getToken = (): string | null => {
  const token = localStorage.getItem(TOKEN_KEY);
  console.debug(`[tokenService] getToken -> ${token}`);
  return token;
};

export const setToken = (token: string): void => {
  localStorage.setItem(TOKEN_KEY, token);
  console.debug(`[tokenService] setToken -> ${token}`);
};

export const clearToken = (): void => {
  localStorage.removeItem(TOKEN_KEY);
  console.debug(`[tokenService] clearToken`);
};

export const getUserId = (): string | null => {
  const id = localStorage.getItem(USER_ID_KEY);
  console.debug(`[tokenService] getUserId -> ${id}`);
  return id;
};

export const setUserId = (id: string): void => {
  localStorage.setItem(USER_ID_KEY, id);
  console.debug(`[tokenService] setUserId -> ${id}`);
};

export const clearUserId = (): void => {
  localStorage.removeItem(USER_ID_KEY);
  console.debug(`[tokenService] clearUserId`);
};

export const clearAllAuth = (): void => {
  clearToken();
  clearUserId();
  console.debug(`[tokenService] clearAllAuth`);
};
