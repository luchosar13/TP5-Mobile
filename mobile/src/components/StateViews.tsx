import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/lib/theme';
import { Button } from './Button';

type IconName = ComponentProps<typeof Ionicons>['name'];

export function Loading() {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

export function ErrorView({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={styles.center}>
      <Ionicons name="cloud-offline-outline" size={56} color={colors.textMuted} />
      <Text style={styles.title}>Algo salió mal</Text>
      <Text style={styles.text}>{message}</Text>
      {onRetry && <Button title="Reintentar" variant="secondary" onPress={onRetry} style={styles.action} />}
    </View>
  );
}

type EmptyProps = {
  icon: IconName;
  title: string;
  text?: string;
  actionTitle?: string;
  onAction?: () => void;
};

export function EmptyState({ icon, title, text, actionTitle, onAction }: EmptyProps) {
  return (
    <View style={styles.center}>
      <Ionicons name={icon} size={64} color={colors.border} />
      <Text style={styles.title}>{title}</Text>
      {text && <Text style={styles.text}>{text}</Text>}
      {actionTitle && onAction && <Button title={actionTitle} onPress={onAction} style={styles.action} />}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 8 },
  title: { fontSize: 18, fontWeight: '700', color: colors.text, textAlign: 'center', marginTop: 8 },
  text: { fontSize: 14, color: colors.textMuted, textAlign: 'center' },
  action: { marginTop: 16, alignSelf: 'stretch' },
});
