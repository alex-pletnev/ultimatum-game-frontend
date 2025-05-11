import React, { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  DataGrid,
  GridColDef,
  GridRenderCellParams,
  GridPaginationModel,
} from '@mui/x-data-grid';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  useGetCurrentUserQuery,
  useGetSessionsQuery,
  useJoinSessionMutation,
  useJoinSessionAsObserverMutation,
  SessionResponse,
} from '@/api/lobbyApi';
import { Role } from '@/types/enums';

/* -------------------------------------------------------------------------- */
/** Schema for the search input (client‑side validation). */
const searchSchema = z.object({
  searchTerm: z
    .string()
    .max(100, { message: 'Размер поискового запроса должен быть меньше 100 символов' })
    .optional()
    .or(z.literal('')),
});

type SearchForm = z.infer<typeof searchSchema>;

/* -------------------------------------------------------------------------- */
/** Tooltip content shown on hover / tap. */
const SessionTooltip: React.FC<{ session: SessionResponse }> = ({ session }) => (
  <Box className="flex flex-col gap-1 p-1">
    <Typography variant="subtitle2">{session.displayName}</Typography>
    <Typography variant="caption">Статус: {session.state}</Typography>
    <Typography variant="caption">
      Команд: {session.teams.length}, Раундов: {session.rounds.length}
    </Typography>
    <Typography variant="caption">Открыта: {session.openToConnect ? 'да' : 'нет'}</Typography>
  </Box>
);

/* -------------------------------------------------------------------------- */
/** Main page component. */
const LobbyPage: React.FC = () => {
  const navigate = useNavigate();

  /* ----------------------------- user request ----------------------------- */
  const {
    data: currentUser,
    isLoading: isUserLoading,
    isError: isUserError,
  } = useGetCurrentUserQuery();

  /* ---------------------------- table state ------------------------------ */
  const [pageModel, setPageModel] = useState<GridPaginationModel>({ page: 0, pageSize: 30 });
  const [searchTerm, setSearchTerm] = useState<string>('');

  /* --------------------------- sessions query ---------------------------- */
  const {
    data: sessionsPage,
    isLoading: isSessionsLoading,
    isFetching: isSessionsFetching,
    isError: isSessionsError,
  } = useGetSessionsQuery({ s: searchTerm, page: pageModel.page, pageSize: pageModel.pageSize });

  const [joinSession] = useJoinSessionMutation();
  const [joinSessionAsObserver] = useJoinSessionAsObserverMutation();

  /* ----------------------------- form setup ------------------------------ */
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SearchForm>({
    resolver: zodResolver(searchSchema),
    defaultValues: { searchTerm: '' },
  });

  const onSubmitSearch = useCallback((data: SearchForm) => {
    setSearchTerm(data.searchTerm ?? '');
    setPageModel((prev) => ({ ...prev, page: 0 }));
  }, []);

  /* ------------------------- action handlers ----------------------------- */
  const handlePlay = useCallback(
    async (sessionId: string) => {
      try {
        await joinSession({ sessionId }).unwrap();
        navigate(`/session/${sessionId}`);
      } catch (err) {
        console.error(err);
      }
    },
    [joinSession, navigate],
  );

  const handleWatch = useCallback(
    async (sessionId: string) => {
      try {
        await joinSessionAsObserver({ sessionId }).unwrap();
        navigate(`/session/${sessionId}`);
      } catch (err) {
        console.error(err);
      }
    },
    [joinSessionAsObserver, navigate],
  );

  /* --------------------------- column config ----------------------------- */
  const columns: GridColDef[] = useMemo(
    () => [
      {
        field: 'displayName',
        headerName: 'Название',
        flex: 1,
        minWidth: 150,
        renderCell: (params: GridRenderCellParams) => (
          <Tooltip
            title={<SessionTooltip session={params.row as SessionResponse} />}
            followCursor
            enterTouchDelay={0}
          >
            <Typography className="cursor-help" noWrap>
              {params.value as string}
            </Typography>
          </Tooltip>
        ),
      },
      {
        field: 'state',
        headerName: 'Статус',
        minWidth: 120,
      },
      {
        field: 'createdAt',
        headerName: 'Создана',
        type: 'dateTime',
        minWidth: 180,
        valueGetter: ({ value }) => new Date(value as string),
      },
      {
        field: 'admin',
        headerName: 'Админ',
        minWidth: 140,
        valueGetter: ({ value }) => (value as SessionResponse['admin'])?.nickname,
      },
      {
        field: 'actions',
        headerName: 'Действия',
        minWidth: 200,
        sortable: false,
        filterable: false,
        renderCell: (params: GridRenderCellParams) => {
          const row = params.row as SessionResponse;
          const disabled = !row.openToConnect;
          return (
            <Box className="flex gap-2">
              <Button
                variant="contained"
                size="small"
                disabled={disabled}
                onClick={() => handlePlay(row.id)}
              >
                Играть
              </Button>
              <Button
                variant="outlined"
                size="small"
                onClick={() => handleWatch(row.id)}
              >
                Смотреть
              </Button>
            </Box>
          );
        },
      },
    ],
    [handlePlay, handleWatch],
  );



  /* --------------------------- pagination -------------------------------- */
  const onPaginationModelChange = useCallback((model: GridPaginationModel) => {
    setPageModel(model);
  }, []);

  /* --------------------------- loading / error --------------------------- */
  if (isUserLoading) {
    return (
      <Box className="flex h-screen w-full items-center justify-center">
        <CircularProgress />
      </Box>
    );
  }
  if (isUserError || !currentUser) {
    return (
      <Box className="flex h-screen w-full items-center justify-center">
        <Typography color="error">Ошибка загрузки данных пользователя</Typography>
      </Box>
    );
  }

  /* ---------------------------------------------------------------------- */
  return (
    <Grid container className="p-4" spacing={4} role="main">
      {/* Левая колонка – профиль */}
      <Grid item xs={12} md={4} lg={3}>
        <Card className="shadow-xl">
          <CardContent>
            <Box className="flex flex-col items-start gap-2">
              <Typography variant="h5" component="h2">
                {currentUser.nickname}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Роль: {currentUser.role}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Дата регистрации: {new Date(currentUser.createdAt).toLocaleDateString()}
              </Typography>
              {currentUser.role === Role.ADMIN && (
                <Button
                  variant="contained"
                  size="large"
                  className="mt-4 w-full"
                  onClick={() => navigate('/session/create')}
                >
                  Создать сессию
                </Button>
              )}
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Правая колонка – список сессий */}
      <Grid item xs={12} md={8} lg={9}>
        <Card className="h-full shadow-xl">
          <CardContent className="flex h-full flex-col gap-4">
            {/* Поиск */}
            <Box component="form" onSubmit={handleSubmit(onSubmitSearch)} aria-label="Поиск сессий">
              <Box className="flex gap-2">
                <TextField
                  {...register('searchTerm')}
                  label="Поиск сессии"
                  variant="outlined"
                  size="small"
                  fullWidth
                  error={!!errors.searchTerm}
                  helperText={errors.searchTerm?.message}
                />
                <Button type="submit" variant="contained">
                  Найти
                </Button>
              </Box>
            </Box>

            {/* Таблица */}
            <Box className="flex-grow">
              <DataGrid
                autoHeight={false}
                rows={sessionsPage?.content ?? []}
                loading={isSessionsLoading || isSessionsFetching}
                columns={columns}
                getRowId={(row) => (row as SessionResponse).id}
                pagination
                paginationMode="server"
                rowCount={sessionsPage?.totalElements ?? 0}
                pageSizeOptions={[10, 30, 50]}
                paginationModel={pageModel}
                onPaginationModelChange={onPaginationModelChange}
                disableRowSelectionOnClick
                getRowClassName={(params) =>
                  params.row.openToConnect ? '' : 'unavailable-row'
                }
                sx={{
                  '& .unavailable-row': {
                    opacity: 0.5,
                  },
                }}
              />
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

export default LobbyPage;
