import { useState } from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, Input, Text } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type { AuthStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/authStore';
import { useTheme } from '@/theme/ThemeContext';
import { validateEmail, validatePassword } from '@/utils/validators';

type RegisterProps = NativeStackScreenProps<AuthStackParamList, 'Register'>;
type LoginProps = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function RegisterScreen({ navigation }: RegisterProps): React.JSX.Element {
  const { theme } = useTheme();
  const { register, status, error } = useAuthStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleRegister = async () => {
    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = 'Le nom est obligatoire.';
    if (!validateEmail(email)) nextErrors.email = 'Adresse email invalide.';
    if (!validatePassword(password)) {
      nextErrors.password = 'Le mot de passe doit contenir au moins 8 caracteres.';
    }
    if (password !== confirmation) {
      nextErrors.confirmation = 'Les mots de passe ne correspondent pas.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    await register(name, email, password);
  };

  return (
    <AppLayout scrollable padded>
      <Text variant="title" style={{ marginBottom: theme.spacing.lg }}>
        Inscription
      </Text>
      <Input label="Nom" value={name} onChangeText={setName} error={errors.name} />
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
      {error ? <Text variant="caption" color="error">{error}</Text> : null}
      <View style={{ marginTop: theme.spacing.md, gap: theme.spacing.sm }}>
        <Button
          title="Creer mon compte"
          loading={status === 'loading'}
          onPress={handleRegister}
        />
        <Button
          title="J'ai deja un compte"
          variant="secondary"
          onPress={() => navigation.navigate('Login')}
        />
      </View>
    </AppLayout>
  );
}

export function LoginScreen({ navigation }: LoginProps): React.JSX.Element {
  const { theme } = useTheme();
  const { login, status, error } = useAuthStore();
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
      {error ? (
        <Text variant="caption" color="error" style={{ marginTop: theme.spacing.sm }}>
          {error}
        </Text>
      ) : null}
      <View style={{ marginTop: theme.spacing.md, gap: theme.spacing.sm }}>
        <Button
          title="Se connecter"
          loading={status === 'loading'}
          onPress={handleLogin}
        />
        <Button
          title="Creer un compte"
          variant="secondary"
          onPress={() => navigation.navigate('Register')}
        />
      </View>
    </AppLayout>
  );
}
