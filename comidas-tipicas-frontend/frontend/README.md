# 📱 Comidas Típicas — App React Native (Expo)

Aplicativo mobile para CRUD de comidas típicas brasileiras, consumindo a API desenvolvida no backend.

## Tecnologias
- **React Native** com **Expo** (SDK 51)
- **Expo Router** (navegação file-based)
- **Expo Image Picker** (seleção de fotos)
- **Axios** (requisições HTTP)
- **@expo/vector-icons** (ícones Ionicons)

## Estrutura

```
frontend/
├── app/
│   ├── _layout.jsx          # Layout raiz com Stack Navigator
│   ├── index.jsx            # Tela inicial — listagem com busca
│   ├── form.jsx             # Tela de cadastro/edição
│   └── detalhe/
│       └── [id].jsx         # Tela de detalhes com editar/excluir
├── src/
│   ├── services/
│   │   └── api.js           # Axios + chamadas à API
│   └── styles/
│       └── theme.js         # Paleta de cores, fontes, listas
├── app.json
└── package.json
```

## Instalação e Uso

```bash
# Instalar dependências
npm install

# Iniciar o projeto
npx expo start
```

Escaneie o QR Code com o **Expo Go** (Android/iOS) ou abra no emulador.

## ⚠️ Configuração da URL da API

Edite o arquivo `src/services/api.js` e ajuste a constante `BASE_URL`:

| Ambiente             | URL                            |
|----------------------|-------------------------------|
| Emulador Android     | `http://10.0.2.2:3000/api`    |
| iOS Simulator        | `http://localhost:3000/api`   |
| Dispositivo físico   | `http://SEU_IP_LOCAL:3000/api`|

Para descobrir seu IP local: `ipconfig` (Windows) ou `ifconfig`/`ip a` (Linux/Mac).

## Funcionalidades

| Tela       | Funcionalidade                              |
|------------|---------------------------------------------|
| Listagem   | Ver todos os pratos, busca por nome/estado  |
| Listagem   | Excluir com confirmação diretamente na lista|
| Listagem   | Pull-to-refresh                             |
| Formulário | Cadastrar novo prato com foto               |
| Formulário | Editar prato existente                      |
| Detalhes   | Ver todos os campos, barra de nota          |
| Detalhes   | Ir para edição ou excluir                   |

## Campos do cadastro

- **Nome** — nome do prato
- **Descrição** — história e características
- **Tipo** — Doce 🍬 ou Salgado 🧂
- **Região** — Norte, Nordeste, Centro-Oeste, Sudeste, Sul
- **Estado** — todos os 27 estados
- **Nota** — de 0 a 10
- **Ingredientes** — adicionar/remover tags
- **Foto** — da galeria do dispositivo
