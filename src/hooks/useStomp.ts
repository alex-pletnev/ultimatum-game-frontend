// src/hooks/useStomp.ts
import { Client, IMessage } from '@stomp/stompjs';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getToken } from '@/services/tokenService';

/**
 * Обёртка над STOMP c:
 *  • авто-reconnect’ом
 *  • CSRF + JWT в query-параметре и заголовках
 *  • *connectDelayMs* — задержка перед первым CONNECT (по-умолчанию 3000 мс)
 */
export const useStomp = (wsEndpoint: string, connectDelayMs = 3000) => {
  const clientRef = useRef<Client | null>(null);
  const [connected, setConnected] = useState(false);
  const [csrf, setCsrf] = useState<{
    token: string;
    headerName: string;
    parameterName: string;
  } | null>(null);

  /* ---------- CSRF ---------- */
  const fetchCsrf = useCallback(() => {
    fetch('http://localhost:8080/api/v1/csrf', {
      method: 'GET',
      credentials: 'include',
      headers: { Accept: 'application/json' },
    })
      .then((r) => {
        if (!r.ok) throw new Error(`CSRF fetch failed: ${r.status}`);
        return r.json();
      })
      .then(
        (d: { token: string; headerName: string; parameterName: string }) =>
          setCsrf(d),
      )
      .catch((err) => console.error('[STOMP] CSRF fetch error', err));
  }, []);

  /* первичное получение CSRF */
  useEffect(() => {
    fetchCsrf();
  }, [fetchCsrf]);

  /* ---------- создание STOMP-клиента ---------- */
  useEffect(() => {
    if (!csrf) return;

    const jwt = getToken();
    const connectHeaders: Record<string, string> = {
      [csrf.headerName]: csrf.token,
    };
    if (jwt) connectHeaders.Authorization = `Bearer ${jwt}`;

    const brokerURL = `${wsEndpoint}?${encodeURIComponent(
      csrf.parameterName,
    )}=${encodeURIComponent(csrf.token)}`;

    const client = new Client({
      brokerURL,
      reconnectDelay: 5000,
      heartbeatIncoming: 20000,
      heartbeatOutgoing: 20000,
      connectHeaders,
    });

    client.onConnect = () => setConnected(true);
    client.onDisconnect = () => {
      setConnected(false);
      fetchCsrf(); // refresh
    };
    client.onWebSocketError = () => {
      setConnected(false);
      fetchCsrf();
    };
    client.onStompError = (frame) => {
      console.error('[STOMP] error', frame);
      setConnected(false);
      fetchCsrf();
    };

    /* ───── задержка перед первым CONNECT ───── */
    const timer = setTimeout(() => client.activate(), connectDelayMs);

    // client.activate();
    clientRef.current = client;

    return () => {
      clearTimeout(timer);
      client.deactivate();
      clientRef.current = null;
    };
  }, [wsEndpoint, csrf, fetchCsrf, connectDelayMs]);

  /* ---------- helpers ---------- */
  const subscribe = useCallback(
    (destination: string, cb: (m: IMessage) => void) => {
      if (!clientRef.current || !connected || !csrf) return () => {};
      const jwt = getToken();
      const headers: Record<string, string> = {
        [csrf.headerName]: csrf.token,
      };
      if (jwt) headers.Authorization = `Bearer ${jwt}`;

      const sub = clientRef.current.subscribe(destination, cb, headers);
      return () => sub.unsubscribe();
    },
    [connected, csrf],
  );

  const send = useCallback(
    (destination: string, body?: string) => {
      if (!clientRef.current || !csrf) return;
      const jwt = getToken();
      const headers: Record<string, string> = {
        [csrf.headerName]: csrf.token,
      };
      if (jwt) headers.Authorization = `Bearer ${jwt}`;

      clientRef.current.publish({ destination, body, headers });
    },
    [csrf],
  );

  return { connected, subscribe, send } as const;
};
