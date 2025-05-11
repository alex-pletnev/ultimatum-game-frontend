import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { TextField, Button } from '@mui/material';
import { useQuickLoginMutation } from '@/api/authApi';

const schema = z.object({
  id: z.string().uuid({ message: 'Invalid UUID' }),
});

type LoginDTO = z.infer<typeof schema>;

const LoginForm = () => {
  const [loginMut, { isLoading }] = useQuickLoginMutation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginDTO>({ resolver: zodResolver(schema) });

  const onSubmit = (data: LoginDTO) => loginMut(data);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
      <TextField
        label="User ID"
        fullWidth
        {...register('id')}
        error={!!errors.id}
        helperText={errors.id?.message}
      />
      <Button variant="contained" type="submit" fullWidth disabled={isLoading}>
        Login
      </Button>
    </form>
  );
};

export default LoginForm;
