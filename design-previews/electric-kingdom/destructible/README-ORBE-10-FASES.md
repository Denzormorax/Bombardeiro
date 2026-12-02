# Orbes elétricos — Reino Elétrico

O workflow `Gerar orbes eletricos do Reino Eletrico` gera dez spritesheets PNG, um para cada fase temática.

- PNG com canal alfa transparente.
- 8 quadros por fase, em grade 4 × 2.
- Esfera vítrea tridimensional com aro luminoso e raios ramificados internos.
- Os raios mudam de geometria entre quadros para permitir animação contínua em sequência rápida.
- Cada fase usa sua própria cor.

Arquivos gerados pelo GitHub Actions neste diretório: `orbe-eletrico-fase-01-azul-8frames.png` até `orbe-eletrico-fase-10-branco-8frames.png`.

Este material é uma prévia de arte. Ainda não está integrado ao jogo.


Geração solicitada em 2026-12-02: executar o workflow para publicar as dez spritesheets PNG.

Correção do gerador: larguras dos traços elétricos convertidas para inteiros antes da renderização.
