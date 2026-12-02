import Ionicons from '@expo/vector-icons/Ionicons';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, FlatList, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { FavoriteButton } from '@/components/FavoriteButton';
import { PriceTag } from '@/components/PriceTag';
import { QuantityStepper } from '@/components/QuantityStepper';
import { ErrorView, Loading } from '@/components/StateViews';
import { StockBadge } from '@/components/StockBadge';
import { api } from '@/lib/api';
import { colors, radius, spacing } from '@/lib/theme';
import { MAX_QUANTITY, useCartStore } from '@/store/cart';

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const productId = Number(id);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [imageIndex, setImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const add = useCartStore((s) => s.add);
  const syncStock = useCartStore((s) => s.syncStock);
  const inCart = useCartStore((s) => s.items.find((i) => i.productId === productId)?.quantity ?? 0);

  const { data: product, isPending, isError, error, refetch } = useQuery({
    queryKey: ['product', productId],
    queryFn: () => api.getProduct(productId),
  });

  useEffect(() => {
    if (product) syncStock(product.id, product.stock);
  }, [product, syncStock]);

  if (isPending) return <Loading />;
  if (isError) return <ErrorView message={error.message} onRetry={refetch} />;

  const available = Math.max(0, Math.min(product.stock, MAX_QUANTITY) - inCart);
  const outOfStock = product.stock <= 0;

  const addToCart = () => {
    add(product, quantity);
    setQuantity(1);
    Alert.alert('Agregado al carrito', `${quantity} × ${product.name}`, [
      { text: 'Seguir comprando', style: 'cancel' },
      { text: 'Ver carrito', onPress: () => router.navigate('/cart') },
    ]);
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerRight: () => <FavoriteButton product={product} size={24} /> }} />
      <ScrollView contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}>
        <View style={styles.gallery}>
          <FlatList
            data={product.images}
            keyExtractor={(img) => String(img.id)}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => setImageIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
            renderItem={({ item }) => (
              <Image source={item.url} style={{ width, height: width }} contentFit="cover" transition={200} />
            )}
            ListEmptyComponent={
              <View style={[styles.noImage, { width, height: width * 0.8 }]}>
                <Ionicons name="image-outline" size={64} color={colors.textMuted} />
              </View>
            }
          />
          {product.images.length > 1 && (
            <View style={styles.dots}>
              {product.images.map((img, i) => (
                <View key={img.id} style={[styles.dot, i === imageIndex && styles.dotActive]} />
              ))}
            </View>
          )}
        </View>

        <View style={styles.info}>
          <Text style={styles.meta}>
            {[product.brand?.name, product.category?.name].filter(Boolean).join(' · ')}
          </Text>
          <Text style={styles.name}>{product.name}</Text>
          <PriceTag
            price={product.price}
            finalPrice={product.finalPrice}
            discountPercent={product.discountPercent}
            size="lg"
          />
          <StockBadge stock={product.stock} />
          {product.description ? <Text style={styles.description}>{product.description}</Text> : null}
        </View>

        {product.specs.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Especificaciones</Text>
            {product.specs.map((spec, i) => (
              <View key={spec.id} style={[styles.specRow, i % 2 === 0 && styles.specRowAlt]}>
                <Text style={styles.specName}>{spec.name}</Text>
                <Text style={styles.specValue}>{spec.value}</Text>
              </View>
            ))}
            <View style={styles.specRow}>
              <Text style={styles.specName}>SKU</Text>
              <Text style={styles.specValue}>{product.sku}</Text>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        {outOfStock ? (
          <Button title="Sin stock" disabled style={styles.flex} />
        ) : available <= 0 ? (
          <Button
            title="Ya tenés el máximo en el carrito"
            variant="secondary"
            onPress={() => router.navigate('/cart')}
            style={styles.flex}
          />
        ) : (
          <>
            <QuantityStepper value={Math.min(quantity, available)} max={available} onChange={setQuantity} />
            <Button title="Agregar al carrito" onPress={addToCart} style={styles.flex} />
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  gallery: { backgroundColor: colors.surface },
  noImage: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.border },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, position: 'absolute', bottom: 12, left: 0, right: 0 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.5)' },
  dotActive: { backgroundColor: '#fff', width: 20 },
  info: { backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.sm },
  meta: { color: colors.textMuted, fontWeight: '600', textTransform: 'uppercase', fontSize: 12 },
  name: { fontSize: 22, fontWeight: '800', color: colors.text },
  description: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: spacing.sm },
  card: {
    backgroundColor: colors.surface,
    margin: spacing.lg,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.text, padding: spacing.lg },
  specRow: { flexDirection: 'row', paddingHorizontal: spacing.lg, paddingVertical: spacing.md, gap: spacing.md },
  specRowAlt: { backgroundColor: colors.background },
  specName: { flex: 1, color: colors.textMuted, fontWeight: '600' },
  specValue: { flex: 1.4, color: colors.text },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  flex: { flex: 1 },
});
