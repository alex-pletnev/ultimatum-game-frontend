// src/pages/AdminGameBoardPage.tsx
import React, { useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  Grid,
  Typography,
} from '@mui/material';
import { DataGrid, GridColDef, GridRowClassNameParams } from '@mui/x-data-grid';
import { useDispatch } from 'react-redux';
import { useAppSelector } from '@/store';
import {
  setSession,
  setRound,
  addOffer,
  addDecision,
  clear,
} from '@/store/adminGameSlice';
import {
  SessionType,
} from '@/types/enums';
import type {
  OfferCreatedResponse,
  DecisionMadeResponse,
  TeamResponse,
  UserResponse,
  SessionWithTeamsAndMembersResponse,
  RoundResponse,
} from '@/types/adminGameDtos';
import { useStomp } from '@/hooks/useStomp';
import { useGetSessionDetailsQuery } from '@/api/sessionAdminApi';
import { useGetCurrentRoundQuery } from '@/api/gameApi';

/** Цвета по номеру раунда */
const roundColors = ['#fff', '#e3f2fd', '#ffecb3', '#e8f5e9', '#fce4ec', '#ede7f6'];

const AdminGameBoardPage: React.FC = () => {
  const { id: sessionId } = useParams<{ id: string }>();
  const dispatch = useDispatch();

  // REST: начальные данные
  const { data: sessionData, isLoading: sessLoad } = useGetSessionDetailsQuery(sessionId!, { skip: !sessionId });
  const { data: roundData, isLoading: roundLoad } = useGetCurrentRoundQuery(sessionId!, { skip: !sessionId });

  useEffect(() => {
    if (sessionData) dispatch(setSession(sessionData));
  }, [sessionData, dispatch]);

  useEffect(() => {
    if (roundData) dispatch(setRound(roundData));
  }, [roundData, dispatch]);

  // WS
  const { connected, subscribe, send } = useStomp('ws://localhost:8080/api/v1/ws', 300);

  useEffect(() => {
    if (!sessionId || !connected) return;

    const unsubSession = subscribe(
      `/topic/session/${sessionId}/sessionStatus`,
      msg => dispatch(setSession(JSON.parse(msg.body) as SessionWithTeamsAndMembersResponse))
    );
    const unsubRound = subscribe(
      `/topic/session/${sessionId}/roundStatus`,
      msg => dispatch(setRound(JSON.parse(msg.body) as RoundResponse))
    );
    const unsubOffer = subscribe(
      `/topic/session/${sessionId}/offerCreated`,
      msg => dispatch(addOffer(JSON.parse(msg.body) as OfferCreatedResponse))
    );
    const unsubDecision = subscribe(
      `/topic/session/${sessionId}/decisionMade`,
      msg => dispatch(addDecision(JSON.parse(msg.body) as DecisionMadeResponse))
    );

    return () => {
      unsubSession();
      unsubRound();
      unsubOffer();
      unsubDecision();
      dispatch(clear());
    };
  }, [connected, subscribe, dispatch, sessionId]);

  const { session, round, offers, decisions } = useAppSelector(s => s.adminGame);

  // ---- Исправленный фрагмент: колонки ----
  const offerCols: GridColDef[] = useMemo(() => [
    {
      field: 'proposer',
      headerName: 'От',
      flex: 1,
      valueGetter: ({ row }: { row: OfferCreatedResponse }) => row.proposer.nickname,
    },
    {
      field: 'team',
      headerName: 'Команда',
      flex: 1,
      valueGetter: ({ row }: { row: OfferCreatedResponse }) => {
        if (session?.config.sessionType !== SessionType.TEAM_BATTLE) return '';
        // Явно типизируем t и m, чтобы избежать implicit any
        const team = session.teams.find((t: TeamResponse) =>
          t.members.some((m: UserResponse) => m.id === row.proposer.id)
        );
        return team?.name ?? '';
      },
    },
    { field: 'offerValue', headerName: 'Сумма', flex: 1 },
  ], [session]);

  const decisionCols: GridColDef[] = useMemo(() => [
    {
      field: 'responder',
      headerName: 'От',
      flex: 1,
      valueGetter: ({ row }: { row: DecisionMadeResponse }) => row.responder.nickname,
    },
    {
      field: 'offer',
      headerName: 'Предложение',
      flex: 1,
      valueGetter: ({ row }: { row: DecisionMadeResponse }) => row.offer.offerValue,
    },
    {
      field: 'decision',
      headerName: 'Решение',
      flex: 1,
      valueGetter: ({ value }: { value: boolean }) => (value ? 'Принят' : 'Отклонен'),
    },
  ], []);

  const rowClass = ({ row }: GridRowClassNameParams) =>
    `round-${row.round.roundNumber}`;

  const stompSendCmd = (cmd: string) => {
    if (!sessionId) return;
    send(`/app/session/${sessionId}/${cmd}`, '');
  };

  if (sessLoad || roundLoad || !session || !round) {
    return (
      <Box className="flex h-screen w-full items-center justify-center">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box className="p-4" role="main">
      <Grid container spacing={2}>
        {/* Offers */}
        <Grid item xs={12} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="h6">Предложения</Typography>
              <DataGrid
                autoHeight
                rows={offers}
                getRowId={r => r.id}
                columns={offerCols}
                density="compact"
                getRowClassName={rowClass}
                sx={{
                  '& .round-1': { backgroundColor: roundColors[1] },
                  '& .round-2': { backgroundColor: roundColors[2] },
                  '& .round-3': { backgroundColor: roundColors[3] },
                  '& .round-4': { backgroundColor: roundColors[4] },
                  '& .round-5': { backgroundColor: roundColors[5] },
                }}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Center info (подробности) */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent className="flex flex-col gap-2">
              <Typography variant="h4">{session.displayName}</Typography>
              <Typography color="text.secondary">ID: {session.id}</Typography>
              <Divider />
              <Typography variant="subtitle1">Общее о сессии</Typography>
              <Typography>Статус: {session.state}</Typography>
              <Typography>Создана: {new Date(session.createdAt).toLocaleString()}</Typography>
              <Typography>Админ: {session.admin.nickname}</Typography>
        
              <Typography>
                Команд: {session.teams.length}, Участников: {session.members.length}, Наблюдателей: {session.observers.length}
              </Typography>
              <Typography>
                Названия команд: {session.teams.map(t => t.name).join(', ')}
              </Typography>
              <Divider />
              <Typography variant="subtitle1">Конфигурация</Typography>
              <Typography>Тип игры: {session.config.sessionType}</Typography>
              <Typography>Раундов всего: {session.config.numRounds}</Typography>
              <Typography>Команд в игре: {session.config.numTeams}</Typography>
              <Typography>Макс. игроков: {session.config.numPlayers}</Typography>
              <Typography>Сумма на раунд: {session.config.roundSum}</Typography>
              <Divider />
              <Typography variant="subtitle1">Текущий раунд</Typography>
              <Typography>Номер: {round.roundNumber}</Typography>
              <Typography>Фаза: {round.roundPhase}</Typography>
              <Typography>Предложений: {round.offers.length}</Typography>
              <Typography>Решений: {round.decisions.length}</Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Decisions */}
        <Grid item xs={12} lg={3}>
          <Card>
            <CardContent>
              <Typography variant="h6">Решения</Typography>
              <DataGrid
                autoHeight
                rows={decisions}
                getRowId={r => r.id}
                columns={decisionCols}
                density="compact"
                getRowClassName={rowClass}
                sx={{
                  '& .round-1': { backgroundColor: roundColors[1] },
                  '& .round-2': { backgroundColor: roundColors[2] },
                  '& .round-3': { backgroundColor: roundColors[3] },
                  '& .round-4': { backgroundColor: roundColors[4] },
                  '& .round-5': { backgroundColor: roundColors[5] },
                }}
              />
            </CardContent>
          </Card>
        </Grid>

        {/* Controls */}
        <Grid item xs={12}>
          <Box className="flex justify-center gap-4 mt-4">
            <Button variant="contained" onClick={() => stompSendCmd('start')}>
              Старт
            </Button>
            <Button variant="outlined" onClick={() => stompSendCmd('close')}>
              Закрыть
            </Button>
            <Button variant="outlined" onClick={() => stompSendCmd('open')}>
              Открыть
            </Button>
            <Button
              variant="contained"
              color="secondary"
              onClick={() => stompSendCmd('round.start')}
            >
              Следующий раунд
            </Button>
            <Button
              variant="contained"
              color="secondary"
              onClick={() => stompSendCmd('round.start')}
            >
              Экспорт статистики CSV
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AdminGameBoardPage;
