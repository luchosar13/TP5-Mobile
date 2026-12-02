import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet } from 'react-native';
import { useFavoriteToggle } from '@/hooks/useFavorites';
import type { Product } from '@/lib/types';
import { colors } from '@/lib/theme';

export function FavoriteButton({ product, size = 22, floating = false }: { product: Product; size?: number; floating?: boolean }) {
  const { isFavorite, toggle } = useFavoriteToggle();
  const active = isFavorite(product.id);
  return (
    <Pressable
      onPress={() => toggle(product)}
      hitSlop={10}
      style={floating ? styles.floating : undefined}
      accessibilityLabel={active ? 'Quitar de favoritos' : 'Agregar a favoritos'}
    >
      <Ionicons name={active ? 'heart' : 'heart-outline'} size={size} color={active ? colors.discount : colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  floating: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 999,
    padding: 6,
  },
});
