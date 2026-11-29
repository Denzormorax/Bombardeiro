# Mundo 8 — Reino das Águas

## Recursos ativos nas dez fases
- **Atlas de pisos e blocos:** `ocean_reef_themes.svg`, com quatro colunas e dez linhas de células 128×128.
- **Piso:** dez SVGs quadrados exclusivos (`ocean_floor_phase_01.svg` a `ocean_floor_phase_10.svg`), com areia, recife e reflexos solares. Cada imagem é rasterizada uma vez em um canvas `TILE × TILE` e repetida nas células de chão.
- **Blocos indestrutíveis:** algas volumétricas geradas no próprio jogo em quatro variantes e doze quadros por fase; o cache é construído em etapas e reutilizado.
- **Blocos destrutíveis:** dez SVGs de bolhas peroladas (`ocean_soap_bubble_phase_01.svg` a `ocean_soap_bubble_phase_10.svg`), uma variante cromática por fase. A sombra fixa usa `ocean_bubble_pixel_ground_shadow.svg`.
- **Efeitos das bolhas destrutíveis:** bolha 3D, sombra fixa, filete branco animado no contorno e três pequenas bolhas brancas ascendentes. Os quatro elementos são pré-compostos em um atlas de 48 quadros por fase; cada bloco é desenhado com uma única chamada `drawImage` por atualização da camada.
- **Animação e memória:** a camada de bolhas é atualizada a 18 Hz e reutilizada entre as atualizações; somente os atlas da fase atual e da fase anterior ficam retidos durante a transição. O movimento vertical, o brilho e as partículas permanecem visíveis.
- **Bolhas ambientais do piso:** `ocean_bubbles_animated.png`, carregado para o efeito de pequenas bolhas que sobem pelo cenário.
- **Desempenho:** não há gradientes, sombras ou sprites de partículas recriados para cada bloco a cada quadro. Os efeitos são pré-compostos durante a preparação da fase, antes da entrada na partida.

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

## Seleção e progressão
A tela de seleção reaproveita somente a organização visual do Mundo 7 — caminho curvo, dez nós numerados, mascote indicador e painel de progresso — com identidade oceânica própria. O Mundo 7 não é alterado.

O Mundo 8 tem progresso independente (`bomberquest-ocean-unlocked`) e entra na sequência após o Reino dos Templos. Física, colisões, IA, bombas, dano e regras dos blocos destrutíveis existentes são preservados.
