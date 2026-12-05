# Elétrica e montagem de móveis

Landing page estática do empreendedor. Esta etapa cobre a estrutura, a fotografia de fundo e a abertura cinematográfica. Os textos definitivos, o número de WhatsApp e as fotos de trabalhos ainda não foram inseridos.

## Como executar

```bash
npm install
npm run dev
```

O site abre em `http://localhost:5173`. Para gerar a versão de produção: `npm run build`.

## Estrutura

```text
public/images/original/   fotografia de fundo (PNG e WebP)
public/images/layers/     camadas futuras, ainda vazia
src/js/animations.js      posicionamento da cena, parallax e timeline GSAP
src/js/navigation.js      menu, rolagem suave e seção ativa
src/styles/main.css       Tailwind e identidade visual
src/styles/animations.css camadas da fotografia
src/main.js               entrada da página
```

## Abertura

A sequência roda uma vez a cada carregamento e não trava o menu, a rolagem nem os links. Com `prefers-reduced-motion: reduce`, ou se o JavaScript falhar, a fotografia original aparece iluminada e o texto fica visível.

A foto já está com a luminária acesa. O “apagado” é um véu escuro sobre ela. O acendimento dissipa esse véu, com um brilho quente curto na posição do quebra-luz. Os símbolos recebem um pulso de luz e voltam à aparência original.

## Furadeira

A ferramenta ainda não se move. A imagem é um arquivo único; deslocá-la por cima da foto deixaria um rastro. Quando existirem os dois arquivos abaixo, no mesmo tamanho de `paginaprincipal.png` (1672×941), a timeline em `src/js/animations.js` passa a vibrar a furadeira e devolvê-la ao lugar:

- `public/images/layers/cena-sem-furadeira.webp` — a cena com a bancada reconstruída, sem a furadeira
- `public/images/layers/furadeira.webp` — só a furadeira, com fundo transparente, na mesma posição

Não há pó de madeira: na foto a furadeira está apoiada na bancada, não perfurando uma superfície.

## Luminária

O fundo fixo durante a abertura é `public/images/layers/pagina-sem-iluminaria.png`. A luminária que balança é `public/images/layers/luminaria.png`, alinhada ao fio da cena. Ela começa inclinada cerca de −8°, acende durante o movimento e para no centro, acesa, em aproximadamente 5 segundos. A foto completa permanece por baixo apenas como reserva; a cena sem a luminária não é um recorte perfeito dela, então a abertura não dissolve de volta para `paginaprincipal.png`.

## Resolução

O fundo é `public/images/original/paginaprincipal.png`, com 1672×941 px, usado sem recompressão. As camadas da furadeira, quando forem preparadas, precisam nascer dessa mesma imagem e desse mesmo tamanho.
