import React, { useCallback } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  FormControl,
  FormControlLabel,
  FormHelperText,
  Grid,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { SessionState, SessionType } from '@/types/enums';
import { useCreateSessionMutation } from '@/api/sessionApi';
import { useNavigate } from 'react-router-dom';

/* -------------------------------------------------------------------------- */
/** Zod‑schema mirrors backend validation rules. */
const schema = z.object({
  displayName: z
    .string()
    .min(3, 'Минимум 3 символа')
    .max(100, 'Максимум 100 символов'),
  sessionType: z.nativeEnum(SessionType),
  numRounds: z
    .number({ invalid_type_error: 'Введите число' })
    .int('Должно быть целым')
    .min(1, 'Минимум 1')
    .max(10, 'Максимум 10'),
  numTeams: z
    .number({ invalid_type_error: 'Введите число' })
    .int('Целое')
    .min(0, 'Не может быть < 0')
    .max(5, 'Макс 5'),
  numPlayers: z
    .number({ invalid_type_error: 'Введите число' })
    .int('Целое')
    .min(2, 'Мин 2')
    .max(120, 'Макс 120'),
  roundSum: z
    .number({ invalid_type_error: 'Введите число' })
    .int()
    .min(10, 'Мин 10')
    .max(100_000, 'Макс 100 000'),
  timeoutMoveSec: z
    .number({ invalid_type_error: 'Введите число' })
    .int()
    .min(10, 'Мин 10')
    .max(300, 'Макс 300'),
  openToConnect: z.boolean().optional().default(true),
});

export type CreateSessionForm = z.infer<typeof schema>;

/* -------------------------------------------------------------------------- */
const defaultValues: CreateSessionForm = {
  displayName: '',
  sessionType: SessionType.FREE_FOR_ALL,
  numRounds: 3,
  numTeams: 0,
  numPlayers: 2,
  roundSum: 100,
  timeoutMoveSec: 30,
  openToConnect: true,
};

/* -------------------------------------------------------------------------- */
const CreateSessionPage: React.FC = () => {
  const navigate = useNavigate();
  const [createSession, { isLoading }] = useCreateSessionMutation();

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<CreateSessionForm>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: 'onChange',
  });

  /* ------------------------------ submit ------------------------------- */
  const onSubmit = useCallback(
    async (values: CreateSessionForm) => {
      try {
        const payload = {
          displayName: values.displayName,
          state: SessionState.CREATED,
          openToConnect: values.openToConnect,
          config: {
            sessionType: values.sessionType,
            numRounds: values.numRounds,
            numTeams: values.numTeams,
            numPlayers: values.numPlayers,
            roundSum: values.roundSum,
            timeoutMoveSec: values.timeoutMoveSec,
          },
        } as const;
        const res = await createSession(payload).unwrap();
        navigate(`/session/admin-room/${res.id}`);
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error(err);
      }
    },
    [createSession, navigate],
  );

  /* -------------------------------------------------------------------- */
  return (
    <Grid container justifyContent="center" className="p-4" role="main">
      <Grid item xs={12} md={8} lg={6}>
        <Card className="shadow-2xl">
          <CardContent>
            <Typography variant="h5" gutterBottom>
              Создать новую сессию
            </Typography>
            <Box component="form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* displayName */}
              <TextField
                label="Название сессии"
                fullWidth
                {...register('displayName')}
                error={!!errors.displayName}
                helperText={errors.displayName?.message ?? 'От 3 до 100 символов'}
              />

              {/* sessionType */}
              <FormControl fullWidth error={!!errors.sessionType}>
                <InputLabel id="sessionType-label">Тип сессии</InputLabel>
                <Controller
                  control={control}
                  name="sessionType"
                  render={({ field }) => (
                    <Select
                      {...field}
                      labelId="sessionType-label"
                      label="Тип сессии"
                    >
                      <MenuItem value={SessionType.FREE_FOR_ALL}>Free for All</MenuItem>
                      <MenuItem value={SessionType.TEAM_BATTLE}>Team Battle</MenuItem>
                    </Select>
                  )}
                />
                <FormHelperText>{errors.sessionType?.message}</FormHelperText>
              </FormControl>

              <Grid container spacing={2}>
                {/* numRounds */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    type="number"
                    label="Кол-во раундов"
                    fullWidth
                    {...register('numRounds', { valueAsNumber: true })}
                    error={!!errors.numRounds}
                    helperText={errors.numRounds?.message ?? '1–10'}
                    InputProps={{ inputProps: { min: 1, max: 10 } }}
                  />
                </Grid>
                {/* numTeams */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    type="number"
                    label="Кол-во команд"
                    fullWidth
                    {...register('numTeams', { valueAsNumber: true })}
                    error={!!errors.numTeams}
                    helperText={errors.numTeams?.message ?? '0–5 (0 = без команд)'}
                    InputProps={{ inputProps: { min: 0, max: 5 } }}
                  />
                </Grid>
                {/* numPlayers */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    type="number"
                    label="Игроков в сессии"
                    fullWidth
                    {...register('numPlayers', { valueAsNumber: true })}
                    error={!!errors.numPlayers}
                    helperText={errors.numPlayers?.message ?? '2–120'}
                    InputProps={{ inputProps: { min: 2, max: 120 } }}
                  />
                </Grid>
                {/* roundSum */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    type="number"
                    label="Сумма на раунд"
                    fullWidth
                    {...register('roundSum', { valueAsNumber: true })}
                    error={!!errors.roundSum}
                    helperText={errors.roundSum?.message ?? '10–100 000'}
                    InputProps={{
                      startAdornment: <InputAdornment position="start">$</InputAdornment>,
                      inputProps: { min: 10, max: 100000 },
                    }}
                  />
                </Grid>
                {/* timeoutMoveSec */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    type="number"
                    label="Тайм‑аут хода, сек"
                    fullWidth
                    {...register('timeoutMoveSec', { valueAsNumber: true })}
                    error={!!errors.timeoutMoveSec}
                    helperText={errors.timeoutMoveSec?.message ?? '10–300'}
                    InputProps={{ inputProps: { min: 10, max: 300 } }}
                  />
                </Grid>
                {/* openToConnect */}
                <Grid item xs={12} sm={6} className="flex items-center">
                  <FormControlLabel
                    control={
                      <Controller
                        name="openToConnect"
                        control={control}
                        render={({ field }) => (
                          <Switch {...field} checked={field.value} color="primary" />
                        )}
                      />
                    }
                    label="Открыта для подключения"
                  />
                </Grid>
              </Grid>

              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={!isValid || isLoading}
              >
                Создать сессию
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

export default CreateSessionPage;
