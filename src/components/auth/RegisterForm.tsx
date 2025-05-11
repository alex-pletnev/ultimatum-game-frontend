import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import {
  TextField,
  Button,
  Stack,
  InputLabel,
  MenuItem,
  FormControl,
  Select,
} from '@mui/material';
import { useQuickRegisterMutation } from '@/api/authApi';
import { Role } from '@/types/enums';

// zod-схема соответствует QuickRegisterBody
const schema = z.object({
  nickname: z.string().min(3, 'Min 3 chars'),
  role: z.nativeEnum(Role),
});

type RegisterDTO = z.infer<typeof schema>;

const RegisterForm = () => {
  const [registerMut, { isLoading }] = useQuickRegisterMutation();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterDTO>({ resolver: zodResolver(schema) });

  const onSubmit = (data: RegisterDTO) => {
    registerMut(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
      <TextField
        label="Nickname"
        fullWidth
        {...register('nickname')}
        error={!!errors.nickname}
        helperText={errors.nickname?.message}
      />
      <Controller
        name="role"
        control={control}
        defaultValue={Role.PLAYER}
        render={({ field }) => (
          <FormControl fullWidth>
            <InputLabel id="role-label">Role</InputLabel>
            <Select labelId="role-label" label="Role" {...field}>
              <MenuItem value={Role.PLAYER}>PLAYER</MenuItem>
              <MenuItem value={Role.ADMIN}>ADMIN</MenuItem>
            </Select>
          </FormControl>
        )}
      />
      {errors.role && <span className="text-sm text-red-600">{errors.role.message}</span>}
      <Button variant="contained" type="submit" fullWidth disabled={isLoading}>
        Register
      </Button>
    </form>
  );
};

export default RegisterForm; 
