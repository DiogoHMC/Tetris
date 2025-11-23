# Changelog - Atualizações para Vercel

## Mudanças Implementadas

### 1. Servidor Embutido (Serverless Functions)
- ✅ Criado `api/game.js` - Serverless function da Vercel
- ✅ Usa HTTP polling ao invés de WebSocket (compatível com Vercel)
- ✅ Não precisa rodar servidor localmente
- ✅ Funciona automaticamente no deploy da Vercel

### 2. Popup de Nomes no Modo Local
- ✅ Ao clicar em "Jogar Local", mostra popup para inserir nomes
- ✅ Só inicia o jogo após confirmar os nomes

### 3. Leaderboard Corrigido
- ✅ Agora salva AMBOS os jogadores quando o jogo termina
- ✅ Salva também quando pressiona ESC para sair
- ✅ Mantém top 10 melhores pontuações

### 4. Lógica do Jogo Verificada
- ✅ Gravidade funcionando corretamente
- ✅ Colisões verificadas
- ✅ Game Over detectado e salva leaderboard
- ✅ ESC para sair funcionando

## Como Funciona Agora

### Modo Local
1. Clica em "Jogar Local (2 Jogadores)"
2. Popup aparece para inserir nomes
3. Clica "Começar"
4. Jogo inicia

### Modo Multiplayer Online
1. Jogador 1: Insere nome e clica "Criar Sala"
2. Recebe Room ID
3. Jogador 2: Insere nome, Room ID e clica "Entrar na Sala"
4. Ambos inserem nomes e clicam "Começar"
5. Jogo inicia com sincronização via API

## Deploy na Vercel

1. Faça commit das mudanças
2. Push para GitHub
3. Vercel detecta e faz deploy automaticamente
4. A API `/api/game` estará disponível automaticamente

## Notas

- O servidor usa memória (reseta em cold start, mas funciona para demo)
- Para produção, considere usar banco de dados (Vercel Postgres, etc)
- Polling HTTP é menos eficiente que WebSocket, mas funciona em serverless

