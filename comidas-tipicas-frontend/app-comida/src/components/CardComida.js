import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Link } from 'expo-router';

export default function CardComida({ dados }) {
  return (
    // Redireciona para /detalhes/id_do_prato
    <Link href={`/detalhes/${dados._id}`} asChild>
      <TouchableOpacity style={styles.card}>
        <Image source={{ uri: dados.imagem }} style={styles.image} />
        <View style={styles.info}>
          <Text style={styles.nome}>{dados.nome}</Text>
          <Text style={styles.regiao}>{dados.regiao}</Text>
        </View>
      </TouchableOpacity>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#f9f9f9', borderRadius: 12, marginBottom: 15, overflow: 'hidden', elevation: 2 },
  image: { width: '100%', height: 150 },
  info: { padding: 12 },
  nome: { fontSize: 18, fontWeight: 'bold' },
  regiao: { fontSize: 14, color: '#666', marginTop: 4 }
});