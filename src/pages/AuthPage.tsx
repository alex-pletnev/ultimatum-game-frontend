// src/pages/AuthPage.tsx
import { useState } from 'react';
import { Tab, Tabs, Box, Typography, Paper } from '@mui/material';
import LoginForm from 'src/components/auth/LoginForm';
import RegisterForm from 'src/components/auth/RegisterForm';

const AuthPage = () => {
  const [tab, setTab] = useState(0);
  return (
    <Box className="flex h-screen items-center justify-center bg-gray-100 p-4">
      <Paper elevation={4} className="w-full max-w-md p-6">
        <Tabs value={tab} onChange={(_, v) => setTab(v)} aria-label="auth tabs" centered>
          <Tab label="Login" id="login-tab" />
          <Tab label="Register" id="register-tab" />
        </Tabs>
        {tab === 0 ? <LoginForm /> : <RegisterForm />}
      </Paper>
    </Box>
  );
};
export default AuthPage;