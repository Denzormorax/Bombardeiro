# Orbes elétricos — Reino Elétrico

O workflow `Gerar orbes eletricos do Reino Eletrico` gera dez spritesheets PNG, um para cada fase temática.

- PNG com canal alfa transparente.
- 12 quadros por fase, em grade 4 × 3 (256 × 256 pixels por quadro).
- Esfera vítrea tridimensional com aro luminoso e raios ramificados internos.
- Os raios mudam de geometria entre quadros para permitir animação contínua em sequência rápida.
- Cada fase usa sua própria cor.

Arquivos usados pelo jogo: `orbe-eletrico-fase-01-azul-12frames.png` até `orbe-eletrico-fase-10-branco-12frames.png`. O renderizador seleciona os 12 quadros a 24 FPS.

As dez spritesheets de 12 quadros estão integradas ao renderizador do Reino Elétrico. As versões de 8 quadros são arquivos históricos de prévia e não devem ser usadas pelo APK.


Geração solicitada em 2026-12-02: executar o workflow para publicar as dez spritesheets PNG.

Correção do gerador: larguras dos traços elétricos convertidas para inteiros antes da renderização.
