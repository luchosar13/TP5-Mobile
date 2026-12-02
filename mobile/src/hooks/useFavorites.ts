import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Alert } from 'react-native';
import { api } from '@/lib/api';
import type { Favorite, Product } from '@/lib/types';
import { useAuthStore } from '@/store/auth';

export const favoritesKey = (userId?: number) => ['favorites', userId ?? 'anon'];

export function useFavorites() {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  return useQuery({
    queryKey: favoritesKey(user?.id),
    queryFn: api.getFavorites,
    enabled: !!token,
  });
}

export function useFavoriteToggle() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const { data: favorites = [] } = useFavorites();
  const key = favoritesKey(user?.id);

  const mutation = useMutation({
    mutationFn: async ({ product, isFavorite }: { product: Product; isFavorite: boolean }) =>
      isFavorite ? api.removeFavorite(product.id) : api.addFavorite(product.id),
    onMutate: async ({ product, isFavorite }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Favorite[]>(key);
      queryClient.setQueryData<Favorite[]>(key, (old = []) =>
        isFavorite
          ? old.filter((f) => f.product.id !== product.id)
          : [{ id: -product.id, product }, ...old]
      );
      return { previous };
    },
    onError: (error, _vars, context) => {
      queryClient.setQueryData(key, context?.previous);
      Alert.alert('Favoritos', error instanceof Error ? error.message : 'No se pudo actualizar');
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  const isFavorite = (productId: number) => favorites.some((f) => f.product.id === productId);

  const toggle = (product: Product) => {
    if (!token) {
      router.push('/login');
      return;
    }
    mutation.mutate({ product, isFavorite: isFavorite(product.id) });
  };

  return { isFavorite, toggle };
}
