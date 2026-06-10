import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { COLORS } from '../src/styles/theme';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: '700', fontSize: 18 },
          contentStyle: { backgroundColor: COLORS.background },
        }}
      >
        <Stack.Screen
          name="index"
          options={{ title: '🍽️ Comidas Típicas', headerTitleAlign: 'center' }}
        />
        <Stack.Screen
          name="form"
          options={({ route }) => ({
            title: route.params?.id ? 'Editar Comida' : 'Nova Comida',
            headerTitleAlign: 'center',
          })}
        />
        <Stack.Screen
          name="detalhe/[id]"
          options={{ title: 'Detalhes', headerTitleAlign: 'center' }}
        />
      </Stack>
    </>
  );
}
