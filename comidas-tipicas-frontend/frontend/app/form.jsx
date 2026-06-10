import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, StyleSheet, ScrollView,
  TouchableOpacity, Alert, ActivityIndicator, Image, Switch,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { comidasService, getImageUrl } from '../src/services/api';
import { COLORS, FONTS, REGIOES, ESTADOS } from '../src/styles/theme';

const FORM_INICIAL = {
  nome: '', descricao: '', regiao: '', estado: '',
  ingredientes: [], tipo: 'salgado', nota: '8',
};

const Campo = ({ label, obrigatorio, error, children }) => (
  <View style={styles.campo}>
    <Text style={styles.label}>
      {label}{obrigatorio && <Text style={{ color: COLORS.error }}> *</Text>}
    </Text>
    {children}
    {error && <Text style={styles.errorText}>{error}</Text>}
  </View>
);

const Picker = ({ value, options, onChange, placeholder }) => (
  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
    <View style={styles.pickerRow}>
      {options.map((opt) => (
        <TouchableOpacity
          key={opt}
          style={[styles.pickerChip, value === opt && styles.pickerChipSelected]}
          onPress={() => onChange(opt)}
        >
          <Text style={[styles.pickerChipText, value === opt && styles.pickerChipTextSelected]}>
            {opt}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  </ScrollView>
);

export default function FormScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const isEditing = !!id;

  const [form, setForm] = useState(FORM_INICIAL);
  const [ingredienteInput, setIngredienteInput] = useState('');
  const [fotoUri, setFotoUri] = useState(null);
  const [fotoExistente, setFotoExistente] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [carregando, setCarregando] = useState(isEditing);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEditing) {
      comidasService.buscarPorId(id)
        .then((res) => {
          const c = res.data.dados;
          setForm({
            nome: c.nome,
            descricao: c.descricao,
            regiao: c.regiao,
            estado: c.estado,
            ingredientes: c.ingredientes || [],
            tipo: c.tipo,
            nota: String(c.nota),
          });
          if (c.foto) setFotoExistente(getImageUrl(c.foto));
        })
        .catch(() => Alert.alert('Erro', 'Não foi possível carregar os dados.'))
        .finally(() => setCarregando(false));
    }
  }, [id]);

  const set = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: null }));
  };

  const adicionarIngrediente = () => {
    const ing = ingredienteInput.trim();
    if (!ing) return;
    if (form.ingredientes.includes(ing)) {
      Alert.alert('Aviso', 'Ingrediente já adicionado.');
      return;
    }
    set('ingredientes', [...form.ingredientes, ing]);
    setIngredienteInput('');
  };

  const removerIngrediente = (ing) =>
    set('ingredientes', form.ingredientes.filter((i) => i !== ing));

  const selecionarFoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão negada', 'É necessário permitir acesso à galeria.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsEditing: true,
      aspect: [4, 3],
    });
    if (!result.canceled) setFotoUri(result.assets[0].uri);
  };

  const validar = () => {
    const errs = {};
    if (!form.nome.trim()) errs.nome = 'Nome é obrigatório';
    if (!form.descricao.trim()) errs.descricao = 'Descrição é obrigatória';
    if (!form.regiao) errs.regiao = 'Selecione a região';
    if (!form.estado) errs.estado = 'Selecione o estado';
    const notaNum = parseFloat(form.nota);
    if (isNaN(notaNum) || notaNum < 0 || notaNum > 10)
      errs.nota = 'Nota deve ser entre 0 e 10';
    return errs;
  };

  const salvar = async () => {
    const errs = validar();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      Alert.alert('Campos inválidos', 'Corrija os campos destacados.');
      return;
    }
    setSalvando(true);
    try {
      if (isEditing) {
        await comidasService.atualizar(id, form, fotoUri);
      } else {
        await comidasService.criar(form, fotoUri);
      }
      Alert.alert('Sucesso! 🎉', isEditing ? 'Comida atualizada!' : 'Comida cadastrada!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (e) {
      Alert.alert('Erro', e?.response?.data?.erro || 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  };

  if (carregando) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const fotoMostrada = fotoUri || fotoExistente;

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.inner}>

        {/* Foto */}
        <Campo label="Foto da Comida">
          <TouchableOpacity style={styles.fotoContainer} onPress={selecionarFoto}>
            {fotoMostrada ? (
              <Image source={{ uri: fotoMostrada }} style={styles.fotoPreview} />
            ) : (
              <View style={styles.fotoPlaceholder}>
                <Ionicons name="camera-outline" size={32} color={COLORS.textMuted} />
                <Text style={styles.fotoPlaceholderText}>Toque para adicionar foto</Text>
              </View>
            )}
          </TouchableOpacity>
          {fotoMostrada && (
            <TouchableOpacity style={styles.removerFotoBtn} onPress={() => { setFotoUri(null); setFotoExistente(null); }}>
              <Text style={styles.removerFotoText}>Remover foto</Text>
            </TouchableOpacity>
          )}
        </Campo>

        {/* Nome */}
        <Campo label="Nome do Prato" obrigatorio error={errors.nome}>
          <TextInput
            style={[styles.input, errors.nome && styles.inputError]}
            placeholder="Ex: Acarajé, Coxinha..."
            value={form.nome}
            onChangeText={(v) => set('nome', v)}
            maxLength={100}
          />
        </Campo>

        {/* Descrição */}
        <Campo label="Descrição" obrigatorio error={errors.descricao}>
          <TextInput
            style={[styles.input, styles.textarea, errors.descricao && styles.inputError]}
            placeholder="Descreva a origem, preparo e sabores..."
            value={form.descricao}
            onChangeText={(v) => set('descricao', v)}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </Campo>

        {/* Tipo */}
        <Campo label="Tipo" obrigatorio>
          <View style={styles.tipoRow}>
            <TouchableOpacity
              style={[styles.tipoBtn, form.tipo === 'salgado' && styles.tipoBtnSalgado]}
              onPress={() => set('tipo', 'salgado')}
            >
              <Text style={[styles.tipoBtnText, form.tipo === 'salgado' && styles.tipoBtnTextSelected]}>
                🧂 Salgado
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tipoBtn, form.tipo === 'doce' && styles.tipoBtnDoce]}
              onPress={() => set('tipo', 'doce')}
            >
              <Text style={[styles.tipoBtnText, form.tipo === 'doce' && styles.tipoBtnTextSelected]}>
                🍬 Doce
              </Text>
            </TouchableOpacity>
          </View>
        </Campo>

        {/* Região */}
        <Campo label="Região" obrigatorio error={errors.regiao}>
          <Picker value={form.regiao} options={REGIOES} onChange={(v) => set('regiao', v)} />
        </Campo>

        {/* Estado */}
        <Campo label="Estado" obrigatorio error={errors.estado}>
          <Picker value={form.estado} options={ESTADOS} onChange={(v) => set('estado', v)} />
        </Campo>

        {/* Nota */}
        <Campo label="Nota (0–10)" obrigatorio error={errors.nota}>
          <TextInput
            style={[styles.input, styles.inputSmall, errors.nota && styles.inputError]}
            placeholder="Ex: 8.5"
            value={form.nota}
            onChangeText={(v) => set('nota', v)}
            keyboardType="decimal-pad"
            maxLength={4}
          />
        </Campo>

        {/* Ingredientes */}
        <Campo label="Ingredientes">
          <View style={styles.ingredienteRow}>
            <TextInput
              style={[styles.input, { flex: 1, marginBottom: 0 }]}
              placeholder="Adicionar ingrediente..."
              value={ingredienteInput}
              onChangeText={setIngredienteInput}
              onSubmitEditing={adicionarIngrediente}
              returnKeyType="done"
            />
            <TouchableOpacity style={styles.addIngBtn} onPress={adicionarIngrediente}>
              <Ionicons name="add" size={22} color="#fff" />
            </TouchableOpacity>
          </View>
          <View style={styles.ingredientesList}>
            {form.ingredientes.map((ing) => (
              <View key={ing} style={styles.ingredienteTag}>
                <Text style={styles.ingredienteTagText}>{ing}</Text>
                <TouchableOpacity onPress={() => removerIngrediente(ing)}>
                  <Ionicons name="close" size={14} color={COLORS.primary} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </Campo>

        {/* Botão Salvar */}
        <TouchableOpacity
          style={[styles.saveBtn, salvando && styles.saveBtnDisabled]}
          onPress={salvar}
          disabled={salvando}
        >
          {salvando ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name={isEditing ? 'save-outline' : 'add-circle-outline'} size={22} color="#fff" />
              <Text style={styles.saveBtnText}>{isEditing ? 'Salvar Alterações' : 'Cadastrar Comida'}</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  inner: { padding: 16 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  campo: { marginBottom: 20 },
  label: { fontSize: 13, color: COLORS.textSecondary, ...FONTS.semiBold, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  errorText: { color: COLORS.error, fontSize: 12, marginTop: 4 },

  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.text,
  },
  inputError: { borderColor: COLORS.error },
  textarea: { height: 100, paddingTop: 12 },
  inputSmall: { width: 120 },

  tipoRow: { flexDirection: 'row', gap: 12 },
  tipoBtn: {
    flex: 1, padding: 14, borderRadius: 12,
    borderWidth: 1.5, borderColor: COLORS.border,
    alignItems: 'center', backgroundColor: COLORS.surface,
  },
  tipoBtnSalgado: { backgroundColor: '#EBF5FB', borderColor: COLORS.salgado },
  tipoBtnDoce: { backgroundColor: '#FDE8F5', borderColor: COLORS.doce },
  tipoBtnText: { fontSize: 15, color: COLORS.textSecondary, ...FONTS.medium },
  tipoBtnTextSelected: { color: COLORS.text, ...FONTS.bold },

  pickerRow: { flexDirection: 'row', paddingBottom: 4, gap: 8 },
  pickerChip: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1, borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  pickerChipSelected: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  pickerChipText: { fontSize: 13, color: COLORS.textSecondary },
  pickerChipTextSelected: { color: '#fff', ...FONTS.semiBold },

  ingredienteRow: { flexDirection: 'row', gap: 10, alignItems: 'center', marginBottom: 10 },
  addIngBtn: {
    width: 46, height: 46, borderRadius: 12,
    backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center',
  },
  ingredientesList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  ingredienteTag: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#FEE2E2', paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 20, borderWidth: 1, borderColor: '#FECACA',
  },
  ingredienteTagText: { fontSize: 13, color: COLORS.primary, ...FONTS.medium },

  fotoContainer: { borderRadius: 12, overflow: 'hidden', borderWidth: 1.5, borderColor: COLORS.border, borderStyle: 'dashed' },
  fotoPreview: { width: '100%', height: 200, resizeMode: 'cover' },
  fotoPlaceholder: { height: 140, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.surfaceAlt },
  fotoPlaceholderText: { marginTop: 8, fontSize: 13, color: COLORS.textMuted },
  removerFotoBtn: { marginTop: 6, alignSelf: 'flex-end' },
  removerFotoText: { color: COLORS.error, fontSize: 13 },

  saveBtn: {
    backgroundColor: COLORS.primary, borderRadius: 14,
    paddingVertical: 16, flexDirection: 'row',
    justifyContent: 'center', alignItems: 'center', gap: 8,
    elevation: 4, shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 6,
  },
  saveBtnDisabled: { backgroundColor: COLORS.textMuted },
  saveBtnText: { color: '#fff', fontSize: 17, ...FONTS.bold },
});
