import { useState } from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { Button, Input, Text } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type { AuthStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/authStore';
import { useTheme } from '@/theme/ThemeContext';
import {
  validateEmail,
  validateName,
  validatePassword,
  validatePasswordConfirmation,
} from '@/utils/validators';

type RegisterProps = NativeStackScreenProps<AuthStackParamList, 'Register'>;
type LoginProps = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function RegisterScreen({
  navigation,
}: RegisterProps): React.JSX.Element {
  const { theme } = useTheme();
  const { register, status, error, clearError } = useAuthStore(
    useShallow((state) => ({
      register: state.register,
      status: state.status,
      error: state.error,
      clearError: state.clearError,
    })),
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleRegister = async () => {
    const nextErrors: Record<string, string> = {};
    const nameError = validateName(name);
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    const confirmationError = validatePasswordConfirmation(
      password,
      confirmation,
    );
    if (nameError) nextErrors.name = nameError;
    if (emailError) nextErrors.email = emailError;
    if (passwordError) nextErrors.password = passwordError;
    if (confirmationError) nextErrors.confirmation = confirmationError;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    await register(name, email, password);
  };

  return (
    <AppLayout scrollable padded>
      <Text variant="title" style={{ marginBottom: theme.spacing.lg }}>
        Inscription
      </Text>
      <View style={{ gap: theme.spacing.sm }}>
        <Input
          label="Nom"
          value={name}
          onChangeText={setName}
          error={errors.name}
        />
        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          error={errors.email}
        />
        <Input
          label="Mot de passe"
          value={password}
          onChangeText={setPassword}
          isPassword
          error={errors.password}
        />
        <Input
          label="Confirmation"
          value={confirmation}
          onChangeText={setConfirmation}
          isPassword
          error={errors.confirmation}
        />
      </View>
      {error ? (
        <Text
          variant="caption"
          color="error"
          style={{ marginTop: theme.spacing.sm }}
        >
          {error}
        </Text>
      ) : null}
      <View style={{ marginTop: theme.spacing.lg, gap: theme.spacing.sm }}>
        <Button
          title="Créer mon compte"
          loading={status === 'loading'}
          onPress={handleRegister}
        />
        <Button
          title="J'ai déjà un compte"
          variant="secondary"
          onPress={() => {
            clearError();
            navigation.navigate('Login');
          }}
        />
      </View>
    </AppLayout>
  );
}

export function LoginScreen({ navigation }: LoginProps): React.JSX.Element {
  const { theme } = useTheme();
  const { login, status, error, clearError } = useAuthStore(
    useShallow((state) => ({
      login: state.login,
      status: state.status,
      error: state.error,
      clearError: state.clearError,
    })),
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    await login(email, password);
  };

  return (
    <AppLayout scrollable padded>
      <Text variant="title" style={{ marginBottom: theme.spacing.lg }}>
        Connexion
      </Text>
      <View style={{ gap: theme.spacing.sm }}>
        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <Input
          label="Mot de passe"
          value={password}
          onChangeText={setPassword}
          isPassword
        />
      </View>
      {error ? (
        <Text
          variant="caption"
          color="error"
          style={{ marginTop: theme.spacing.sm }}
        >
          {error}
        </Text>
      ) : null}
      <View style={{ marginTop: theme.spacing.lg, gap: theme.spacing.sm }}>
        <Button
          title="Se connecter"
          loading={status === 'loading'}
          onPress={handleLogin}
        />
        <Button
          title="Créer un compte"
          variant="secondary"
          onPress={() => {
            clearError();
            navigation.navigate('Register');
          }}
        />
      </View>
    </AppLayout>
  );
}
