// src/pages/StatsPage.tsx
import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Divider,
} from '@mui/material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  LabelList,
} from 'recharts';

/* ---------------- Заглушечные данные ---------------- */

/** Сумма на раунд, заданная в конфиге выбранной сессии */
const ROUND_SUM = 100;

/**
 * a) «Предложение vs Раунд»
 *   – средние предложения шести игроков по раундам.
 *   – лежат в коридоре 41–45 (≈ 43 ± 2 % от 100).
 */
const offersPerRound = [
  { раунд: 1, предложение: 42 },
  { раунд: 2, предложение: 45 },
  { раунд: 3, предложение: 41 },
  { раунд: 4, предложение: 44 },
  { раунд: 5, предложение: 43 },
];

/**
 * b) «Игрок vs Сумма»
 *   – сколько денег накопил каждый игрок за 5 раундов
 *     (предположим, что при каждом принятом предложении
 *      игрок-пропоузер забирает остаток: 100 – offer).
 */
const playerTotals = [
  { игрок: 'Алиса', сумма: 270 },   // делала щедрые offers (сред. 46)—заработала меньше
  { игрок: 'Борис', сумма: 255 },
  { игрок: 'Карина', сумма: 280 }, // offers 40–41
  { игрок: 'Даниил', сумма: 240 }, // offers 48–49
  { игрок: 'Ева',   сумма: 265 },
  { игрок: 'Фёдор', сумма: 250 },
];

/* ---------------- Компонент страницы ---------------- */

const StatsPage: React.FC = () => (
  <Box className="p-6" role="main">
    <Typography variant="h4" gutterBottom>
      Статистика сессии
    </Typography>

    <Typography color="text.secondary" gutterBottom>
      Среднее предложение&nbsp;≈&nbsp;43 % ± 2 %; коэффициент принятия&nbsp;≈&nbsp;78 %
    </Typography>

    <Divider className="mb-6" />

    <Grid container spacing={4}>
      {/* ----------- График 1 ----------- */}
      <Grid item xs={12}>
        <Card className="shadow-lg">
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Предложение vs Раунд
            </Typography>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={offersPerRound}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="раунд" />
                <YAxis
                  domain={[0, ROUND_SUM]}
                  label={{ value: 'Размер предложения, ₽', angle: -90, position: 'insideLeft' }}
                />
                <Tooltip
                  formatter={(v: number) => `${v} ₽  (${Math.round((v / ROUND_SUM) * 100)} %)`}
                  labelFormatter={(v) => `Раунд ${v}`}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="предложение"
                  name="Среднее предложение"
                  stroke="#1976d2"
                  strokeWidth={3}
                  dot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </Grid>

      {/* ----------- График 2 ----------- */}
      <Grid item xs={12}>
        <Card className="shadow-lg">
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Игрок vs Деньги (накоплено за 5 раундов)
            </Typography>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={playerTotals}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="игрок" />
                <YAxis
                  label={{ value: 'Сумма, ₽', angle: -90, position: 'insideLeft' }}
                />
                <Tooltip formatter={(v: number) => `${v} ₽`} />
                <Bar dataKey="сумма" name="Заработок" fill="#ff9800">
                  <LabelList dataKey="сумма" position="top" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  </Box>
);

export default StatsPage;
