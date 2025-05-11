import { Client, IMessage } from '@stomp/stompjs';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getToken } from '@/services/tokenService';

/**
 * Custom hook that wraps @stomp/stompjs with auto-reconnect and simple subscribe/send helpers.
 * Includes CSRF and JWT in the CONNECT frame headers, and adds CSRF/JWT on SUBSCRIBE and SEND frames.
 * Usage:
 *   const { connected, subscribe, send } = useStomp('ws://localhost:8080/api/v1/ws');
 */
export const useStomp = (url: string) => {
  const clientRef = useRef<Client | null>(null);
  const [connected, setConnected] = useState(false);
  const [csrf, setCsrf] = useState<{ token: string; headerName: string } | null>(null);

  // Fetch CSRF token on mount
  useEffect(() => {
    fetch('http://localhost:8080/api/v1/csrf', {
      method: 'GET',
      credentials: 'include',
    })
      .then((res) => res.json())
      .then((data: { token: string; headerName: string }) => {
        setCsrf({ token: data.token, headerName: data.headerName });
      })
      .catch((err) => console.error('[STOMP] CSRF fetch error', err));
  }, []);

  // Initialize STOMP client once we have CSRF
  useEffect(() => {
    if (!csrf) return;

    const token = getToken();
    const connectHeaders: Record<string, string> = {};
    // CSRF header in CONNECT frame
    connectHeaders[csrf.headerName] = csrf.token;
    // Authorization header
    if (token) {
      connectHeaders.Authorization = `Bearer ${token}`;
    }

    const client = new Client({
      brokerURL: url,
      reconnectDelay: 5000,
      heartbeatIncoming: 20000,
      heartbeatOutgoing: 20000,
      connectHeaders,
    });

    client.onConnect = () => setConnected(true);
    client.onDisconnect = () => setConnected(false);
    client.onStompError = (frame) => console.error('[STOMP] error', frame);

    client.activate();
    clientRef.current = client;

    return () => {
      client.deactivate();
      clientRef.current = null;
    };
  }, [url, csrf]);

  const subscribe = useCallback(
    (destination: string, callback: (msg: IMessage) => void) => {
      if (!clientRef.current || !connected || !csrf) return () => {};
      const token = getToken();
      const headers: Record<string, string> = {};
      headers[csrf.headerName] = csrf.token;
      if (token) headers.Authorization = `Bearer ${token}`;

      const sub = clientRef.current.subscribe(destination, callback, headers);
      return () => sub.unsubscribe();
    },
    [connected, csrf],
  );

  const send = useCallback(
    (destination: string, body?: string) => {
      if (!clientRef.current || !csrf) return;
      const token = getToken();
      const headers: Record<string, string> = {};
      headers[csrf.headerName] = csrf.token;
      if (token) headers.Authorization = `Bearer ${token}`;

      clientRef.current.publish({ destination, body, headers });
    },
    [csrf],
  );

  return { connected, subscribe, send } as const;
};
