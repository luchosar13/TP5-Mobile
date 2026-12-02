import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { FormField } from '@/components/FormField';
import { api } from '@/lib/api';
import { colors, spacing } from '@/lib/theme';
import { isEmail } from '@/lib/validation';
import { useAuthStore } from '@/store/auth';

type Errors = { username?: string; email?: string; password?: string; confirm?: string; form?: string };

export default function RegisterScreen() {
  const setSession = useAuthStore((s) => s.setSession);
  const queryClient = useQueryClient();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const next: Errors = {};
    if (username.trim().length < 3) next.username = 'Mínimo 3 caracteres';
    if (!isEmail(email)) next.email = 'Ingresá un email válido';
    if (password.length < 6) next.password = 'Mínimo 6 caracteres';
    if (confirm !== password) next.confirm = 'Las contraseñas no coinciden';
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      const { jwt, user } = await api.register(username.trim(), email.trim().toLowerCase(), password);
      await setSession(jwt, user);
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      router.back();
    } catch (e) {
      setErrors({ form: e instanceof Error ? e.message : 'No se pudo crear la cuenta' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Creá tu cuenta</Text>
        <FormField
          label="Nombre de usuario"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          placeholder="usuario"
          error={errors.username}
        />
        <FormField
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          placeholder="tu@email.com"
          error={errors.email}
        />
        <FormField
          label="Contraseña"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="Mínimo 6 caracteres"
          error={errors.password}
        />
        <FormField
          label="Repetir contraseña"
          value={confirm}
          onChangeText={setConfirm}
          secureTextEntry
          placeholder="Repetí la contraseña"
          error={errors.confirm}
          onSubmitEditing={submit}
        />
        {errors.form ? <Text style={styles.formError}>{errors.form}</Text> : null}
        <Button title="Crear cuenta" onPress={submit} loading={loading} />
        <View style={styles.footer}>
          <Text style={styles.footerText}>¿Ya tenés cuenta?</Text>
          <Button title="Iniciá sesión" variant="ghost" onPress={() => router.replace('/login')} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.surface },
  content: { padding: spacing.xl, gap: spacing.lg },
  title: { fontSize: 26, fontWeight: '800', color: colors.text },
  formError: { color: colors.danger, fontSize: 14, textAlign: 'center' },
  footer: { alignItems: 'center' },
  footerText: { color: colors.textMuted },
});
