import Ionicons from '@expo/vector-icons/Ionicons';
import { useInfiniteQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { OrderStatusBadge } from '@/components/OrderStatusBadge';
import { EmptyState, ErrorView, Loading } from '@/components/StateViews';
import { api } from '@/lib/api';
import { formatDate, formatPrice } from '@/lib/format';
import { colors, radius, spacing } from '@/lib/theme';
import { useAuthStore } from '@/store/auth';

export default function OrdersScreen() {
  const user = useAuthStore((s) => s.user);
  const orders = useInfiniteQuery({
    queryKey: ['orders', user?.id],
    queryFn: ({ pageParam }) => api.getOrders(pageParam),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.pagination.page < last.pagination.pageCount ? last.pagination.page + 1 : undefined,
    enabled: !!user,
  });

  if (!user) {
    return (
      <EmptyState
        icon="receipt-outline"
        title="Iniciá sesión para ver tus compras"
        actionTitle="Iniciar sesión"
        onAction={() => router.push('/login')}
      />
    );
  }
  if (orders.isPending) return <Loading />;
  if (orders.isError) return <ErrorView message={orders.error.message} onRetry={() => orders.refetch()} />;

  const items = orders.data.pages.flatMap((p) => p.items);

  return (
    <FlatList
      data={items}
      keyExtractor={(o) => String(o.id)}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <Pressable
          style={({ pressed }) => [styles.card, pressed && styles.pressed]}
          onPress={() => router.push(`/orders/${item.id}`)}
        >
          <View style={styles.header}>
            <Text style={styles.code}>{item.code}</Text>
            <OrderStatusBadge status={item.status} />
          </View>
          <Text style={styles.date}>{formatDate(item.createdAt)}</Text>
          <Text style={styles.products} numberOfLines={2}>
            {item.items.map((i) => `${i.quantity}× ${i.productName}`).join(', ')}
          </Text>
          <View style={styles.bottom}>
            <Text style={styles.total}>{formatPrice(item.total)}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </View>
        </Pressable>
      )}
      onEndReached={() => orders.hasNextPage && !orders.isFetchingNextPage && orders.fetchNextPage()}
      onEndReachedThreshold={0.5}
      refreshControl={
        <RefreshControl refreshing={orders.isRefetching} onRefresh={() => void orders.refetch()} tintColor={colors.primary} />
      }
      ListFooterComponent={orders.isFetchingNextPage ? <ActivityIndicator color={colors.primary} /> : undefined}
      ListEmptyComponent={
        <EmptyState
          icon="bag-outline"
          title="Todavía no hiciste compras"
          actionTitle="Ir a la tienda"
          onAction={() => router.dismissTo('/')}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, gap: spacing.md, flexGrow: 1 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, gap: 6 },
  pressed: { opacity: 0.85 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  code: { fontSize: 15, fontWeight: '700', color: colors.text },
  date: { color: colors.textMuted, fontSize: 13 },
  products: { color: colors.text, fontSize: 14 },
  bottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  total: { fontSize: 17, fontWeight: '800', color: colors.text },
});
