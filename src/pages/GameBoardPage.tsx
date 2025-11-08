// src/pages/GameBoardPage.tsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  CircularProgress,
  Slider,
  Typography,
  Button,
} from '@mui/material';
import { useDispatch } from 'react-redux';
import { useAppSelector } from '@/store';
import {
  setRound,
  setMyOffer,
  clearMyOffer,
} from '@/store/gameSlice';
import { RoundPhase } from '@/types/enums';
import {
  CreateOfferCmd,
  MakeDecisionCmd,
  OfferCreatedResponse,
  RoundResponse,
} from '@/types/gameDtos';
import { useStomp } from '@/hooks/useStomp';
import { useGetCurrentRoundQuery } from '@/api/gameApi';

const GameBoardPage: React.FC = () => {
  const { id: sessionId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const userId = useAppSelector((s) => s.auth.userId);
  const { round, myOffer } = useAppSelector((s) => s.game);

  /* локальная форма */
  const [offerAmount, setOfferAmount] = useState(0);
  const [waiting, setWaiting] = useState(false);

  /* -------- REST: начальное состояние -------- */
  const {
    data: initialRound,
    isLoading: isRoundLoading,
    isError: isRoundError,
  } = useGetCurrentRoundQuery(sessionId as string, { skip: !sessionId });

  /* кладём в слайс, когда получили */
  useEffect(() => {
    if (initialRound) dispatch(setRound(initialRound));
  }, [initialRound, dispatch]);

  /* -------- STOMP -------- */
  const { connected, subscribe, send } = useStomp(
    'ws://localhost:8080/api/v1/ws',
    300,
  );

  useEffect(() => {
    if (!sessionId || !connected) return undefined;

    /* round status */
    const unsubRound = subscribe(
      `/topic/session/${sessionId}/roundStatus`,
      (msg) => {
        try {
          const dto: RoundResponse = JSON.parse(msg.body);
          dispatch(setRound(dto));
          if (dto.roundPhase !== RoundPhase.WAIT_OFFERS) setWaiting(false);
          if (dto.roundPhase === RoundPhase.FINISHED) {
            navigate(`/session/${sessionId}/result`);
          }
        } catch {
          console.error('Bad roundStatus payload');
        }
      },
    );

    /* player-specific offer */
    let unsubOffer = () => {};
    if (userId) {
      unsubOffer = subscribe(
        `/topic/session/${sessionId}/player/${userId}/offer`,
        (msg) => {
          try {
            const dto: OfferCreatedResponse = JSON.parse(msg.body);
            dispatch(setMyOffer(dto));
          } catch {
            console.error('Bad Offer payload');
          }
        },
      );
    }

    return () => {
      unsubRound();
      unsubOffer();
      dispatch(clearMyOffer());
    };
  }, [connected, sessionId, subscribe, dispatch, navigate, userId]);

  /* -------- UI helpers -------- */
  const maxSum = useMemo(() => round?.session.config.roundSum ?? 0, [round]);

  const handleSendOffer = useCallback(() => {
    if (!sessionId) return;
    const cmd: CreateOfferCmd = { amount: offerAmount };
    send(`/app/session/${sessionId}/offer.create`, JSON.stringify(cmd));
    setWaiting(true);
  }, [sessionId, offerAmount, send]);

  const handleDecision = useCallback(
    (accept: boolean) => {
      if (!sessionId || !myOffer) return;
      const cmd: MakeDecisionCmd = { offerId: myOffer.id, decision: accept };
      send(`/app/session/${sessionId}/make.decision`, JSON.stringify(cmd));
      setWaiting(true);
    },
    [sessionId, myOffer, send],
  );

  /* -------- loading / error -------- */
  if (!round && (isRoundLoading || !connected))
    return (
      <Box className="flex h-screen w-full items-center justify-center">
        <CircularProgress />
      </Box>
    );

  if (isRoundError)
    return (
      <Box className="flex h-screen w-full items-center justify-center">
        <Typography color="error">Не удалось загрузить раунд</Typography>
      </Box>
    );

  /* ---------- UI by phase ---------- */
  let cardContent: React.ReactNode = null;

  switch (round?.roundPhase) {
    case RoundPhase.CREATED:
      cardContent = <Typography>Раунд в статусе CREATED</Typography>;
      break;

    case RoundPhase.WAIT_OFFERS:
      cardContent = waiting ? (
        <Typography>Ожидайте остальных игроков…</Typography>
      ) : (
        <>
          <Typography gutterBottom>Выберите сумму для предложения</Typography>
          <Slider
            value={offerAmount}
            min={0}
            max={maxSum}
            step={1}
            onChange={(_, v) => setOfferAmount(v as number)}
            valueLabelDisplay="on"
            sx={{ mt: 4, mb: 4 }}
          />
          <Box className="flex justify-center">
            <Button variant="contained" onClick={handleSendOffer} disabled={!connected}>
              Отправить
            </Button>
          </Box>
        </>
      );
      break;

    case RoundPhase.ALL_OFFERS_RECEIVED:
      cardContent = <Typography>Перемешивание…</Typography>;
      break;

    case RoundPhase.OFFERS_SENT:
      cardContent = waiting ? (
        <Typography>Ожидание решений других игроков…</Typography>
      ) : myOffer ? (
        <>
          <Typography variant="h6" gutterBottom>
            Вам сделали предложение: {myOffer.offerValue}
          </Typography>
          <Box className="flex gap-4 justify-center mt-4">
            <Button
              variant="contained"
              onClick={() => handleDecision(true)}
              disabled={!connected}
            >
              Принять
            </Button>
            <Button
              variant="outlined"
              color="error"
              onClick={() => handleDecision(false)}
              disabled={!connected}
            >
              Отклонить
            </Button>
          </Box>
        </>
      ) : (
        <Typography>Ожидание предложения…</Typography>
      );
      break;

    case RoundPhase.ALL_DECISIONS_RECEIVED:
      cardContent = <Typography>Фаза раунда ALL_DECISIONS_RECEIVED</Typography>;
      break;

    case RoundPhase.FINISHED:
      cardContent = <Typography>Фаза раунда FINISHED</Typography>;
      break;

    default:
      cardContent = <Typography>Неизвестная фаза</Typography>;
  }

  return (
    <Box className="p-4" role="main">
      <Typography variant="h5" gutterBottom>
        Раунд #{round?.roundNumber}
      </Typography>
      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
        Сессия: {round?.session.displayName} | Сумма раунда:{' '}
        {round?.session.config.roundSum}
      </Typography>

      <Box className="mt-6 flex justify-center">
        <Card sx={{ width: 420 }}>
          <CardContent
            className="flex flex-col gap-4 items-center text-center"
            sx={{ minHeight: 260 }}
          >
            {cardContent}
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default GameBoardPage;
