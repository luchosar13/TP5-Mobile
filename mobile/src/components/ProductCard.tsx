import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Product } from '@/lib/types';
import { colors, radius } from '@/lib/theme';
import { FavoriteButton } from './FavoriteButton';
import { PriceTag } from './PriceTag';

export function ProductCard({ product }: { product: Product }) {
  const outOfStock = product.stock <= 0;
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={() => router.push(`/product/${product.id}`)}
    >
      <View>
        <Image
          source={product.images[0]?.thumbnailUrl}
          style={[styles.image, outOfStock && styles.faded]}
          contentFit="cover"
          transition={200}
        />
        {product.discountPercent > 0 && (
          <View style={styles.discount}>
            <Text style={styles.discountText}>-{product.discountPercent}%</Text>
          </View>
        )}
        {outOfStock && (
          <View style={styles.soldOut}>
            <Text style={styles.soldOutText}>Sin stock</Text>
          </View>
        )}
        <FavoriteButton product={product} size={18} floating />
      </View>
      <View style={styles.body}>
        <Text style={styles.brand} numberOfLines={1}>
          {product.brand?.name ?? ' '}
        </Text>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <PriceTag price={product.price} finalPrice={product.finalPrice} discountPercent={product.discountPercent} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  pressed: { opacity: 0.9 },
  image: { width: '100%', aspectRatio: 1, backgroundColor: colors.border },
  faded: { opacity: 0.45 },
  body: { padding: 10, gap: 4 },
  brand: { fontSize: 11, color: colors.textMuted, textTransform: 'uppercase', fontWeight: '600' },
  name: { fontSize: 14, color: colors.text, fontWeight: '600', minHeight: 36 },
  discount: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: colors.discount,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  discountText: { color: '#fff', fontWeight: '800', fontSize: 12 },
  soldOut: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(17,24,39,0.85)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  soldOutText: { color: '#fff', fontWeight: '700', fontSize: 12 },
});
