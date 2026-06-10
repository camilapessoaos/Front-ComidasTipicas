

import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import api from '../../src/services/api';
import CardComida from '../../src/components/CardComida';

export default function Home() {
  const [comidas, setComidas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function carregarComidas() {
      try {
        // Chamando o endpoint que você já criou no backend
        const response = await api.get('/comidas'); 
        setComidas(response.data);
      } catch (error) {
        console.error("Erro ao buscar comidas:", error);
      } finally {
        setLoading(false);
      }
    }

    carregarComidas();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#FF6347" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Culinária Típica</Text>
      <FlatList
        data={comidas}
        keyExtractor={(item) => item._id} // O Mongo usa _id
        renderItem={({ item }) => <CardComida dados={item} />}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, marginTop: 40 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' }
});