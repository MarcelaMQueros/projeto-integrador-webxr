# Quadro Elétrico WebXR

Projeto Integrador de Realidade Aumentada e Virtual.
Um quadro elétrico onde disjuntores, barramento e fios são montados num trilho DIN, pensado para rodar em três regimes: tela, visor (VR) e câmera (AR).

Grupo: Marcela Queros e Virgilio.

Estado atual: a montagem pode ser feita na tela, no VR e no AR.
Dá para pegar cada peça (disjuntores, barramento e fios) com o gatilho do controle, com o clique do mouse ou com o toque, e colocar no lugar verde que aparece no trilho. Quando as três condições da Seção 6 da especificação são cumpridas, as luzes do quadro acendem e o placar da parede mostra "Circuito fechado!".

Especificação completa: [docs/especificacao.md](docs/especificacao.md)
Diário de decisões: [decisoes.md](decisoes.md)

## Como rodar

Precisa do Node.js 20 ou mais novo.

```bash
git clone https://github.com/MarcelaMQueros/projeto-integrador-webxr.git
cd projeto-integrador-webxr
git checkout modulo-03
npm install
npm run dev
```

Abra `https://localhost:5173` no navegador.
O certificado é gerado na hora pelo Vite e é autoassinado, então o navegador vai reclamar: clique em "Avançado" e depois em "Continuar para localhost".
O HTTPS é obrigatório porque a API WebXR só existe em contexto seguro.

Para abrir no celular ou no visor, eles precisam estar na mesma rede Wi-Fi que o computador.
Use o endereço que aparece no terminal em `Network`, por exemplo `https://192.168.0.10:5173`.

Sem visor e sem celular com AR, dá para testar a sessão imersiva com a extensão Immersive Web Emulator (Meta) no Chrome.

## O que aparece na tela

- Painel da esquerda: a sonda. Mostra se a API WebXR existe, se o aparelho declara VR e AR e, depois que uma sessão abre, o estado de cada recurso pedido, as fontes de entrada e os graus de liberdade.
- Painel da direita: mensagem, botão de recomeçar, atalhos por botão e o resultado da troca de pai.
- Na parede, ao lado do quadro: o placar da montagem (esquerda) e o indicador de custo do quadro (direita).

Botões:

1. **Prender disjuntor-1 no trilho**: troca o pai do disjuntor-1 (da bancada para o trilho) e mostra a posição no mundo antes e depois. Clicando de novo ele volta para a bancada.
2. **Mover o quadro**: o quadro desliza na parede. O trilho vai junto porque é filho do fundo da caixa. Se o disjuntor-1 estiver preso no trilho, ele vai junto também.
3. **Simular máquina lenta**: gasta 30 ms a mais em cada quadro. O quadro continua andando na mesma velocidade, só fica menos suave, e o indicador mostra os quadros acima do teto.

## Como montar o quadro

1. Mire numa peça da bancada e aperte o gatilho (no PC, clique; no celular, toque). A peça fica amarela e os lugares livres ficam verdes.
2. Mire num lugar verde e aperte de novo. A peça vai para lá (é a troca de pai, `trocarDePai`).
3. Ordem: os 3 disjuntores no trilho, um do lado do outro. Depois o barramento (só entra com os 3 juntos) e os 6 fios (só entram em disjuntor que já está no trilho). A ordem entre barramento e fios é livre.
4. Quando tudo está no lugar, os 3 LEDs do quadro ficam verdes e o placar mostra "Circuito fechado!".
5. O botão vermelho "Recomeçar" na bancada (ou o botão do painel) devolve tudo para a bancada.

Os botões do painel (em "Atalhos por botão") continuam funcionando no PC e colocam a peça na primeira vaga livre.

O mouse gira a câmera (botão esquerdo), arrasta (botão direito) e aproxima (rodinha). No celular: 1 dedo gira, pinça com 2 dedos aproxima. Um clique rápido, sem arrastar, escolhe a peça.

Em VR os painéis HTML não aparecem, por isso a mensagem e a contagem ficam no placar dentro da cena (na parede, à esquerda do quadro). O indicador de custo continua à direita.

## Aparelhos testados

| Aparelho | Regime que abriu | O que não abriu |
|---|---|---|
|  PC , Windows, Chrome [versão] | Tela: cena, sonda, troca de pai, montagem e indicador funcionando|
|  Celular [POCO F3], Android , Chrome  | Tela: cena, sonda e botões funcionando, montagem pelos botões do painel | Não testado: montagem por toque direto na peça (ainda não existe nesta versão) 

## Arquivos principais

- `src/demos/03_demo.ts`: cria o renderer, liga os botões e roda o laço de animação.
- `src/scene.ts`: monta a árvore da cena (parede, quadro, trilho, bancada e peças).
- `src/hierarquia.ts`: troca de pai preservando a posição no mundo.
- `src/montagem.ts`: as regras de encaixe e a conferência de que o circuito fechou.
- `src/interacao.ts`: escolher a peça e o lugar com o raio do controle, o clique ou o toque.
- `src/placar.ts`: o placar desenhado dentro da cena (mensagem e contagem das peças).
- `src/orcamento.ts`: tetos do quadro e médias do custo.
- `src/indicador.ts`: o painel de custo desenhado dentro da cena.
- `src/sonda.ts`: consulta ao aparelho e relatório na tela.

## Licença

MIT, ver [LICENSE](LICENSE).
