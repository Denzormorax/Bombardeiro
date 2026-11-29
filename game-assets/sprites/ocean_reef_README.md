# Mundo 8 — Reino das Águas

## Integração visual
- **Atlas:** `ocean_reef_themes.svg`, 512×1280 px, quatro colunas por dez fases, células de 128×128 px.
- **Piso:** dez texturas quadradas exclusivas (`ocean_floor_phase_01.svg` a `ocean_floor_phase_10.svg`), uma por fase, com água, leito marinho e reflexos ondulados de luz solar subaquática. A textura é repetida individualmente em cada quadradinho de chão, sem esticar uma imagem única sobre o mapa.
- **Bloco indestrutível:** APNG de algas marinhas com transparência/quadros animados, desenhado por cima da base do recife.
- **Bloco destrutível:** APNG de bolhas peroladas recortadas, com reflexos iridescentes e movimento de flutuação.
- **Efeito de piso:** pequenas bolhas brancas semitransparentes sobem continuamente em pontos distribuídos pelo mapa.
- **Desempenho:** somente o SVG da fase atual é carregado sob demanda e rasterizado uma vez em um canvas quadrado `TILE × TILE`, reutilizado por todos os quadradinhos de chão na composição estática. Não é criado canvas de textura do tamanho do mapa nem há rasterização por quadro. Apenas o cache de algas da fase atual é gerado (4 variantes × 12 quadros); partículas das bolhas destrutíveis usam sprite branco pré-renderizado, sem gradientes radiais por quadro; posições das bolhas do piso são criadas na montagem do mapa.

## As dez fases
1. **Jardim das Anêmonas** — Jardins de anêmonas e corais ramificados sob feixes de luz turquesa, areia clara e pequenas pérolas. Paleta: #13d8c3, #ff648e, #ffd45e, #9b75ff, #52e89c.
2. **Atol das Pérolas** — Atol de águas translúcidas, conchas nacaradas, recifes em tons de rosa e âmbar. Paleta: #31b9ff, #ff9a59, #ee65c8, #78e9c7, #ffe07a.
3. **Floresta Abissal** — Floresta abissal com algas altas, rochas profundas e bioluminescência violeta e azul. Paleta: #1c579e, #24d9e6, #a67aff, #b8e65c, #ff7d72.
4. **Baía das Conchas** — Baía de conchas gigantes, corais macios e jardins de algas verde-água. Paleta: #5be1d0, #c4a0ff, #ff987f, #ffe079, #188fa2.
5. **Recife das Flores** — Recife floral com corais em forma de flores, esponjas coloridas e cardumes. Paleta: #16bd8a, #ff76b9, #ffe45e, #40caff, #a17bfa.
6. **Naufrágio Encantado** — Naufrágio antigo coberto de corais, esponjas e vegetação marinha luminosa. Paleta: #213e69, #25d3cf, #c18a58, #ff7e91, #a17ce8.
7. **Reino das Águas-Vivas** — Jardins de águas-vivas translúcidas e luzes azuladas, rosas e violetas. Paleta: #5545d8, #35b9ff, #f05bc5, #78f2de, #ffd05a.
8. **Jardins dos Cavalos-Marinhos** — Pradarias marinhas com cavalos-marinhos, algas ondulantes e corais alaranjados. Paleta: #159c98, #ffad4c, #ff75b9, #c4a6ff, #f5e56a.
9. **Catedral de Coral** — Catedral submarina de coral, arcos naturais e jardins de recife multicoloridos. Paleta: #3475e9, #f45ec1, #6fe29a, #ffb94e, #52dfe5.
10. **Trono do Oceano** — Trono oceânico monumental, corais raros, pérolas e brilho majestoso nas profundezas. Paleta: #236bdc, #ff659f, #51e3c0, #ffdb58, #ac83ff.

## Seleção de fases
A tela de seleção reaproveita somente a organização visual do Mundo 7 — caminho curvo, dez nós numerados, mascote indicador e painel de progresso — com identidade oceânica própria. O Mundo 7 não é alterado.

O Mundo 8 tem progresso independente (`bomberquest-ocean-unlocked`) e entra na sequência após o Reino dos Templos. Física, colisões, IA, bombas, dano e regras dos blocos destrutíveis existentes são preservados.
## Texturas de piso por fase

Cada fase carrega seu próprio SVG quadrado de piso com reflexos de luz solar. O SVG é rasterizado uma única vez em um canvas `TILE × TILE` e essa mesma textura quadrada é repetida em cada célula de chão. Assim, cada quadradinho mostra a textura completa da fase, sem uma imagem gigantesca cobrindo o mapa. Os dez arquivos ficam em `game-assets/sprites/ocean_floor_phase_01.svg` até `ocean_floor_phase_10.svg`.

As pequenas bolhas que sobem do topo das bolhas grandes dos blocos destrutíveis foram aumentadas e clareadas. O sprite é pré-renderizado e reutilizado, evitando a criação repetida de gradientes durante a animação.
