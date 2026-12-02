import { router } from 'expo-router';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { ProductCard } from '@/components/ProductCard';
import { EmptyState, ErrorView, Loading } from '@/components/StateViews';
import { useFavorites } from '@/hooks/useFavorites';
import { colors, spacing } from '@/lib/theme';
import { useIsLoggedIn } from '@/store/auth';

export default function FavoritesScreen() {
  const loggedIn = useIsLoggedIn();
  const { data, isPending, isError, error, refetch, isRefetching } = useFavorites();

  if (!loggedIn) {
    return (
      <EmptyState
        icon="heart-outline"
        title="Guardá tus productos favoritos"
        text="Iniciá sesión para ver y guardar tus favoritos."
        actionTitle="Iniciar sesión"
        onAction={() => router.push('/login')}
      />
    );
  }
  if (isPending) return <Loading />;
  if (isError) return <ErrorView message={error.message} onRetry={refetch} />;

  return (
    <FlatList
      data={data}
      keyExtractor={(f) => String(f.product.id)}
      numColumns={2}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <View style={styles.cell}>
          <ProductCard product={item.product} />
        </View>
      )}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} tintColor={colors.primary} />}
      ListEmptyComponent={
        <EmptyState
          icon="heart-dislike-outline"
          title="Todavía no tenés favoritos"
          text="Tocá el corazón en un producto para guardarlo acá."
          actionTitle="Explorar productos"
          onAction={() => router.navigate('/')}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingTop: spacing.md, paddingBottom: spacing.xl, flexGrow: 1 },
  row: { paddingHorizontal: spacing.md, gap: spacing.md },
  cell: { flex: 1, maxWidth: '50%', marginBottom: spacing.md },
});
