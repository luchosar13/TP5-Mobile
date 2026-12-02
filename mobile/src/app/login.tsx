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

export default function LoginScreen() {
  const setSession = useAuthStore((s) => s.setSession);
  const queryClient = useQueryClient();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const next: typeof errors = {};
    if (!isEmail(email)) next.email = 'Ingresá un email válido';
    if (!password) next.password = 'Ingresá tu contraseña';
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      const { jwt, user } = await api.login(email.trim().toLowerCase(), password);
      await setSession(jwt, user);
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      router.back();
    } catch (e) {
      setErrors({ form: e instanceof Error ? e.message : 'No se pudo iniciar sesión' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>¡Hola de nuevo!</Text>
        <Text style={styles.subtitle}>Ingresá para guardar favoritos y finalizar tus compras.</Text>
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
          autoComplete="password"
          placeholder="Tu contraseña"
          error={errors.password}
          onSubmitEditing={submit}
        />
        {errors.form ? <Text style={styles.formError}>{errors.form}</Text> : null}
        <Button title="Iniciar sesión" onPress={submit} loading={loading} />
        <View style={styles.footer}>
          <Text style={styles.footerText}>¿No tenés cuenta?</Text>
          <Button title="Registrate" variant="ghost" onPress={() => router.replace('/register')} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.surface },
  content: { padding: spacing.xl, gap: spacing.lg },
  title: { fontSize: 26, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 15, color: colors.textMuted, marginTop: -spacing.sm },
  formError: { color: colors.danger, fontSize: 14, textAlign: 'center' },
  footer: { alignItems: 'center' },
  footerText: { color: colors.textMuted },
});
