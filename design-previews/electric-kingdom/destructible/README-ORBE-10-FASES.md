# Esferas elétricas — Reino Elétrico

## Arquivos ativos no jogo

- Fases 1 a 9: `assets/eletro/esfera-fase-01.svg` até `assets/eletro/esfera-fase-09.svg`.
- Fase 10: `orbe-eletrico-fase-10-branco-original.png`, preservada como textura branca original.

Os nove SVGs foram gerados/atualizados em 18/12/2026. Eles têm fundo transparente, núcleo escuro, contorno prismático e raios internos rápidos com animação SMIL contínua. O jogo rasteriza cada SVG em canvas pequeno e reutiliza o bitmap na camada cacheada.

## Arquivos antigos

As spritesheets PNG de 8 e 12 quadros foram retiradas do caminho ativo e removidas desta pasta. O gerador e o workflow antigos que recriavam essas spritesheets também foram desativados/removidos para impedir que as texturas iniciais voltem ao APK.

A fase 10 continua usando a textura branca original, pois as novas variantes SVG de hoje cobrem as fases 1 a 9.
