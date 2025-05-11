// src/pages/AdminRoomPage.tsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  Grid,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Switch,
  Typography,
} from '@mui/material';
import GroupsIcon from '@mui/icons-material/Groups';
import PersonIcon from '@mui/icons-material/Person';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';

import { useGetSessionDetailsQuery } from '@/api/sessionAdminApi';
import { SessionType, SessionState } from '@/types/enums';
import { useStomp } from '@/hooks/useStomp';
import type {
  SessionWithTeamsAndMembersResponse,
  TeamResponse,
  UserResponse,
} from '@/api/sessionAdminApi';

const AdminRoomPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    data: session,
    isLoading,
    isError,
  } = useGetSessionDetailsQuery(id as string, { skip: !id });

  /** local state (live via STOMP) */
  const [liveSession, setLiveSession] = useState<SessionWithTeamsAndMembersResponse | null>(
    session ?? null,
  );

  /* sync once REST resolved */
  useEffect(() => {
    if (session) setLiveSession(session);
  }, [session]);

  /** STOMP */
  const { connected, subscribe, send: stompSend } = useStomp(
    'ws://localhost:8080/api/v1/ws',
  );

  /* subscribe sessionStatus */
  useEffect(() => {
    if (!id || !connected) return undefined;
    const unsub = subscribe(`/topic/session/${id}/sessionStatus`, (msg) => {
      try {
        const dto: SessionWithTeamsAndMembersResponse = JSON.parse(msg.body);
        setLiveSession(dto);
      } catch {
        // eslint-disable-next-line no-console
        console.error('Bad sessionStatus payload');
      }
    });
    return () => unsub();
  }, [connected, id, subscribe]);

  /** helpers */
  const teams = useMemo(() => liveSession?.teams ?? [], [liveSession]);
  const observers = useMemo(() => liveSession?.observers ?? [], [liveSession]);

  const handleToggleOpen = useCallback(() => {
    if (!id || !stompSend || !liveSession) return;
    const dest = `/app/session/${id}/${liveSession.openToConnect ? 'close' : 'open'}`;
    stompSend(dest, '');
  }, [id, liveSession, stompSend]);

  const handleStartGame = useCallback(() => {
    if (!id || !stompSend) return;
    stompSend(`/app/session/${id}/start`, '');
    navigate(`/session/${id}/game-admin`);
  }, [id, stompSend, navigate]);

  if (isLoading) {
    return (
      <Box className="flex h-screen w-full items-center justify-center">
        <CircularProgress />
      </Box>
    );
  }

  if (isError || !liveSession) {
    return (
      <Box className="flex h-screen w-full items-center justify-center">
        <Typography color="error">Не удалось загрузить данные сессии</Typography>
      </Box>
    );
  }

  /* ----------- UI ----------- */
  return (
    <Box className="p-4" role="main">
      <Typography variant="h4" gutterBottom>
        Сессия: {liveSession.displayName}
      </Typography>

      <Grid container spacing={4}>
        {/* left panel */}
        <Grid item xs={12} md={4} lg={3}>
          <Card className="shadow-lg" aria-label="Информация о сессии">
            <CardContent className="flex flex-col gap-2">
              <Typography variant="subtitle1">Статус: {liveSession.state}</Typography>
              <Typography variant="subtitle1">
                Администратор: {liveSession.admin.nickname}
              </Typography>
              <Typography variant="subtitle2" color="text.secondary">
                Создана: {new Date(liveSession.createdAt).toLocaleString()}
              </Typography>
              <Divider className="my-2" />
              <Typography variant="subtitle2">Параметры игры</Typography>
              <Typography variant="body2">
                Тип игры: {liveSession.config.sessionType}
              </Typography>
              <Typography variant="body2">Раундов: {liveSession.config.numRounds}</Typography>
              <Typography variant="body2">Команд: {liveSession.config.numTeams}</Typography>
              <Typography variant="body2">Игроков: {liveSession.config.numPlayers}</Typography>
              <Typography variant="body2">Сумма раунда: {liveSession.config.roundSum}</Typography>
              <Typography variant="body2">
                Таймаут хода (сек): {liveSession.config.timeoutMoveSec}
              </Typography>
              <Divider className="my-2" />
              <Box className="flex items-center justify-between">
                <Typography variant="body1">Открыта для подключения</Typography>
                <Switch
                  checked={liveSession.openToConnect}
                  onChange={handleToggleOpen}
                  inputProps={{ 'aria-label': 'toggle open to connect' }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* right panel */}
        <Grid item xs={12} md={8} lg={9}>
          <Grid container spacing={2}>
            {liveSession.config.sessionType === SessionType.TEAM_BATTLE ? (
              teams.map((team) => (
                <Grid key={team.id} item xs={12} md={6}>
                  <TeamCard team={team} />
                </Grid>
              ))
            ) : (
              <Grid item xs={12}>
                <Card className="shadow" aria-label="Список игроков">
                  <CardContent>
                    <Typography variant="h6" className="mb-2 flex items-center gap-1">
                      <PeopleAltIcon /> Игроки ({liveSession.members.length})
                    </Typography>
                    <UserList users={liveSession.members} />
                  </CardContent>
                </Card>
              </Grid>
            )}

            {/* observers */}
            <Grid item xs={12}>
              <Card className="shadow" aria-label="Список наблюдателей">
                <CardContent>
                  <Typography variant="h6" className="mb-2 flex items-center gap-1">
                    <PersonIcon /> Наблюдатели ({observers.length})
                  </Typography>
                  <UserList users={observers} emptyText="Нет наблюдателей" />
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>
      </Grid>

      {/* start button */}
      <Box className="mt-8 flex justify-center">
        <Button
          variant="contained"
          size="large"
          disabled={!connected || liveSession.state !== SessionState.CREATED}
          onClick={handleStartGame}
        >
          Начать игру
        </Button>
      </Box>
    </Box>
  );
};

/* -------- helper comps -------- */
interface TeamCardProps {
  team: TeamResponse;
}
const TeamCard: React.FC<TeamCardProps> = ({ team }) => (
  <Card className="shadow" aria-label={`Команда ${team.name}`}>
    <CardContent>
      <Typography variant="h6" className="mb-2 flex items-center gap-1">
        <GroupsIcon /> {team.name} ({team.members.length})
      </Typography>
      <UserList users={team.members} emptyText="Нет игроков" />
    </CardContent>
  </Card>
);

interface UserListProps {
  users: UserResponse[];
  emptyText?: string;
}
const UserList: React.FC<UserListProps> = ({ users, emptyText = 'Пусто' }) => {
  if (users.length === 0) return <Typography color="text.secondary">{emptyText}</Typography>;
  return (
    <List dense>
      {users.map((u) => (
        <ListItem key={u.id} disablePadding>
          <ListItemAvatar>
            <Avatar>{u.nickname[0].toUpperCase()}</Avatar>
          </ListItemAvatar>
          <ListItemText primary={u.nickname} secondary={u.role} />
        </ListItem>
      ))}
    </List>
  );
};

export default AdminRoomPage;
