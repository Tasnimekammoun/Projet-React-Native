import { useState } from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, Input, Text } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type { DiscoverStackParamList } from '@/navigation/types';
import type { Category } from '@/types';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'Discover'>;
const categories: Category[] = ['entree', 'plat', 'dessert', 'petit-dejeuner', 'snack'];

export function DiscoverScreen({ navigation }: Props): React.JSX.Element {
  const [query, setQuery] = useState('');
  return (
    <AppLayout scrollable padded>
      <Text variant="title">Decouvrir</Text>
      <Input
        label="Recherche"
        value={query}
        onChangeText={setQuery}
        placeholder="Titre ou ingredient"
      />
      <Text variant="subtitle" style={{ marginTop: 16 }}>
        Categories
      </Text>
      <View style={{ gap: 8, marginTop: 8 }}>
        {categories.map((category) => (
          <Button
            key={category}
            title={category}
            variant="secondary"
            onPress={() => navigation.navigate('Category', { category })}
          />
        ))}
      </View>
    </AppLayout>
  );
}
