# Esferas elétricas — Reino Elétrico

## Arquivos ativos no jogo

- Fases 1 a 9: spritesheets PNG transparentes de 12 quadros, em grade 4×3, animadas a 24 FPS.
- Fase 10: `orbe-eletrico-fase-10-branco-original.png`, preservada como textura branca original.

Cada quadro das nove spritesheets contém a esfera vítrea, raios internos ramificados rápidos, halo luminoso, contorno prismático brilhante e luzes coloridas pulsantes. Os raios permanecem dentro da esfera; não há pontas externas.

## Renderização e desempenho

O jogo seleciona um dos 12 quadros por fase a 24 FPS e o desenha em uma camada cacheada. O brilho e os raios já fazem parte dos quadros PNG; não são dependentes de animação SMIL nem de filtros SVG no WebView. A fase 10 permanece estática e preserva o PNG branco original.
