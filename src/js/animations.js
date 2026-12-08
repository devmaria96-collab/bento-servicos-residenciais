import gsap from 'gsap';

/*
  Abertura cinematográfica sobre a fotografia original.

  A imagem já chega com a luminária acesa. O apagado é um véu escuro,
  mais denso no quebra-luz. Ao sair, a luz da própria foto volta.
  O brilho quente só acompanha o acendimento e não permanece,
  para a cena terminar com a estética original.

  Furadeira — ainda sem camada isolada.
  Para animá-la sem fantasma nem buraco, são necessários dois arquivos
  com o mesmo tamanho de public/images/original/paginaprincipal.png (1672×941):

  - public/images/layers/cena-sem-furadeira.webp
    a mesma cena, com a bancada reconstruída no lugar da ferramenta
  - public/images/layers/furadeira.webp
    só a furadeira, fundo transparente, na mesma posição do quadro

  Com os dois arquivos no quadro, use:
  <img data-cena-sem-furadeira class="scene__plate" alt="" src="/images/layers/cena-sem-furadeira.webp" />
  <img data-furadeira class="scene__drill" alt="" src="/images/layers/furadeira.webp" />

  A broca isolada não entra na cena. A ferramenta visível é só furadeira.png.
  Não há partículas. A ferramenta está apoiada, não furando a bancada.

  Luminária — o balanço também depende de duas camadas do mesmo quadro (1672×941).
  Sem elas, a foto permanece inteira: rotacionar um recorte duplicaria o fio e o quebra-luz.

  - public/images/layers/parede-sem-luminaria.png
    a mesma cena, com a parede reconstruída atrás do fio e do quebra-luz
  - public/images/layers/luminaria.png
    só o fio e a luminária, fundo transparente, na mesma posição
    O fio toca a borda superior em x ≈ 359–373 px. O eixo do pêndulo é 21,9% × 0%.

  <img data-parede-sem-luminaria class="scene__plate" alt="" src="/images/layers/parede-sem-luminaria.png" />
  <img data-luminaria class="scene__fixture" alt="" src="/images/layers/luminaria.png" />
*/

const RECORTE_LATERAL_MAXIMO = 0.045;

let cenaPreparada = false;

export function prepararCena(imagem) {
  const quadro = document.querySelector('[data-cena-quadro]');
  if (!quadro || !imagem?.naturalWidth) return;

  const proporcao = imagem.naturalWidth / imagem.naturalHeight;
  const posicionar = () => posicionarQuadro(quadro, proporcao);

  posicionar();

  if (cenaPreparada) return;
  cenaPreparada = true;

  let agendado = false;
  const agendar = () => {
    if (agendado) return;
    agendado = true;
    requestAnimationFrame(() => {
      agendado = false;
      posicionar();
    });
  };

  window.addEventListener('resize', agendar);
  iniciarParallax(quadro);
}

function posicionarQuadro(quadro, proporcao) {
  const larguraViewport = window.innerWidth;
  const alturaViewport = window.innerHeight;

  let largura;
  let altura;

  if (larguraViewport / alturaViewport > proporcao) {
    largura = larguraViewport;
    altura = larguraViewport / proporcao;
  } else {
    altura = alturaViewport;
    largura = alturaViewport * proporcao;
  }

  const recorteLateral = Math.max(0, (largura - larguraViewport) / 2 / largura);
  let preencheTela = recorteLateral <= RECORTE_LATERAL_MAXIMO;

  if (!preencheTela) {
    largura = larguraViewport;
    altura = larguraViewport / proporcao;
  }

  const sobraVertical = altura - alturaViewport;
  const header = document.querySelector('[data-header]');
  const folgaDoMenu = header?.offsetHeight ?? 0;
  const topo = sobraVertical > 0 ? -sobraVertical * 0.22 : folgaDoMenu;
  const esquerda = (larguraViewport - largura) / 2;

  quadro.style.width = `${largura}px`;
  quadro.style.height = `${altura}px`;
  quadro.style.left = `${esquerda}px`;
  quadro.style.top = `${topo}px`;
  quadro.style.transform = 'none';

  document.documentElement.style.setProperty('--cena-altura', `${altura}px`);
  document.documentElement.style.setProperty('--cena-topo', `${Math.max(topo, 0)}px`);
  document.documentElement.style.setProperty('--cena-quadro-topo', `${topo}px`);
  document.documentElement.classList.toggle('cena-contida', !preencheTela);
  quadro.dataset.parallax = sobraVertical > 48 ? 'on' : 'off';
}

function iniciarParallax(quadro) {
  const movimento = quadro.querySelector('[data-cena-motion]');
  if (!movimento) return;

  const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)');
  const estreito = window.matchMedia('(max-width: 767px)');
  let deslocamento = 0;

  const atualizar = () => {
    const permitido = quadro.dataset.parallax === 'on' && !reduzir.matches && !estreito.matches;

    if (!permitido) {
      if (deslocamento !== 0) {
        deslocamento = 0;
        movimento.style.transform = 'translate3d(0, 0, 0)';
      }
      return;
    }

    const proximo = Math.max(-18, Math.min(18, window.scrollY * 0.03));
    if (proximo === deslocamento) return;
    deslocamento = proximo;
    movimento.style.transform = `translate3d(0, ${proximo}px, 0)`;
  };

  window.addEventListener('scroll', atualizar, { passive: true });
  reduzir.addEventListener('change', atualizar);
  estreito.addEventListener('change', atualizar);
}

export function iniciarSequenciaDeAbertura() {
  const raiz = document.documentElement;
  if (raiz.classList.contains('reduce-motion')) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (raiz.dataset.abertura === 'em-andamento' || raiz.dataset.abertura === 'concluida') return;

  const dim = document.querySelector('[data-luz-ambiente]');
  const lampada = document.querySelector('[data-luz-lampada]');
  const simbolos = document.querySelector('[data-luz-simbolos]');
  const textos = document.querySelectorAll('[data-entrada]');
  const tituloCena = document.querySelector('[data-chamada-titulo]');
  const subtituloCena = document.querySelector('[data-chamada-subtitulo]');
  const furadeira = document.querySelector('[data-furadeira]');
  const cenaSemFuradeira = document.querySelector('[data-cena-sem-furadeira]');
  const furadeiraPronta = Boolean(furadeira && cenaSemFuradeira);
  const luminaria = document.querySelector('[data-luminaria]');
  const paredeSemLuminaria = document.querySelector('[data-parede-sem-luminaria]');
  const apagada = document.querySelector('[data-luminaria-apagada]');
  const luminariaPronta = Boolean(luminaria && paredeSemLuminaria);

  if (!dim || !lampada || !simbolos) {
    raiz.classList.add('reduce-motion');
    return;
  }

  gsap.set(dim, { opacity: 1 });
  gsap.set([lampada, simbolos], { opacity: 0 });
  gsap.set(textos, { opacity: 0, y: 18 });
  if (tituloCena && subtituloCena) {
    gsap.set([tituloCena, subtituloCena], { opacity: 0, y: 16 });
  }

  const linha = gsap.timeline({
    defaults: { ease: 'power2.inOut' },
    onComplete: () => {
      raiz.dataset.abertura = 'concluida';
    },
  });

  raiz.dataset.abertura = 'em-andamento';

  // Etapa 1 — ambiente em expectativa (0 a 0,5s).
  // O véu já está aplicado. A foto continua visível, com a luminária abafada.
  // Com a camada isolada, ela já nasce inclinada 8°, presa ao topo do fio.
  linha.addLabel('ambiente', 0);

  if (luminariaPronta) {
    adicionarBalancoDaLuminaria(linha, luminaria, lampada, apagada);
  }

  // Etapa 2 — acendimento (0,5 a 1,5s).
  // Acontece durante o balanço, quando a camada da luminária existe.
  // Oscilação curta, sem flash branco. No fim, véu e brilho saem
  // e permanece a iluminação original da fotografia.
  linha.addLabel('lampada', 1);
  linha
    .to(lampada, { opacity: 0.22, duration: 0.14, ease: 'power1.out' }, 1)
    .to(lampada, { opacity: 0.08, duration: 0.1, ease: 'power1.inOut' }, 1.14)
    .to(lampada, { opacity: 0.52, duration: 0.24, ease: 'power2.out' }, 1.26)
    .to(dim, { opacity: 0.42, duration: 0.46, ease: 'power2.out' }, 1.2)
    .to(lampada, { opacity: 0.3, duration: 0.14 }, 1.58)
    .to(dim, { opacity: 0.55, duration: 0.12 }, 1.56)
    .to(lampada, { opacity: luminariaPronta ? 0.42 : 0, duration: 0.38, ease: 'power1.out' }, 1.72)
    .to(dim, { opacity: 0, duration: 0.42, ease: 'power1.inOut' }, 1.68);

  agendarSom(linha, '[data-som-interruptor]', 1);

  const inicioFuradeira = 2;
  linha.addLabel('furadeira', inicioFuradeira);

  if (furadeiraPronta) {
    adicionarMovimentoDaFuradeira(linha, furadeira, inicioFuradeira);
    agendarSom(linha, '[data-som-furadeira]', inicioFuradeira);
    linha.call(() => pararSom('[data-som-furadeira]'), null, inicioFuradeira + 1.5);
  }

  const inicioSimbolos = 3.5;
  const inicioTexto = 4.15;

  linha.addLabel('simbolos', inicioSimbolos);
  linha
    .to(simbolos, { opacity: 0.48, duration: 0.22, ease: 'power2.out' }, inicioSimbolos)
    .to(simbolos, { opacity: 0.18, duration: 0.12, ease: 'power1.inOut' }, inicioSimbolos + 0.22)
    .to(simbolos, { opacity: 0, duration: 0.16, ease: 'power1.out' }, inicioSimbolos + 0.34);

  linha.addLabel('interface', inicioTexto);
  linha.fromTo(
    textos,
    { opacity: 0, y: 18 },
    {
      opacity: 1,
      y: 0,
      duration: 0.7,
      stagger: 0.12,
      ease: 'power2.out',
      clearProps: 'transform',
    },
    inicioTexto,
  );

  if (tituloCena && subtituloCena) {
    linha.fromTo(
      tituloCena,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.75, ease: 'power2.out', clearProps: 'transform' },
      4,
    );
    linha.fromTo(
      subtituloCena,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out', clearProps: 'transform' },
      5,
    );
  }

  observarReducaoDeMovimento(linha, dim, lampada, simbolos, textos, luminariaPronta ? luminaria : null);
}

function adicionarBalancoDaLuminaria(linha, luminaria, luz, apagada) {
  // A luminária gira no ponto em que o fio cruza o topo da cena.
  // A luz da parede usa o mesmo eixo, no quadro inteiro.
  // A amplitude cai a cada meia oscilação até parar no centro.
  const passos = [
    { rotation: 6, duration: 0.85, ease: 'sine.inOut' },
    { rotation: -4.2, duration: 0.82, ease: 'sine.inOut' },
    { rotation: 2.8, duration: 0.78, ease: 'sine.inOut' },
    { rotation: -1.6, duration: 0.74, ease: 'sine.inOut' },
    { rotation: 0.8, duration: 0.7, ease: 'sine.inOut' },
    { rotation: 0, duration: 0.7, ease: 'power2.out' },
  ];

  gsap.set(luminaria, { transformOrigin: '46.31% 0%', rotation: -8 });
  gsap.set(luz, { transformOrigin: '19.18% 0%', rotation: -8 });
  if (apagada) gsap.set(apagada, { opacity: 1 });

  linha.to(luminaria, { keyframes: passos, ease: 'none' }, 0);
  linha.to(luz, { keyframes: passos, ease: 'none' }, 0);
  if (apagada) {
    linha.to(apagada, { opacity: 0, duration: 0.9, ease: 'power2.out' }, 1.05);
  }
}

function adicionarMovimentoDaFuradeira(linha, furadeira, inicio) {
  const vibracao = [
    { x: 0.3, y: 0.08, rotation: 0.12, duration: 0.18, ease: 'power1.in' },
    { x: 1.6, y: 0.28, rotation: 0.5, duration: 0.11 },
    { x: -1.3, y: -0.16, rotation: -0.45, duration: 0.1 },
    { x: 1.8, y: 0.22, rotation: 0.5, duration: 0.1 },
    { x: -1.5, y: -0.18, rotation: -0.48, duration: 0.1 },
    { x: 1.4, y: 0.2, rotation: 0.42, duration: 0.1 },
    { x: -1.2, y: -0.12, rotation: -0.36, duration: 0.1 },
    { x: 1.1, y: 0.14, rotation: 0.3, duration: 0.11 },
    { x: -0.6, y: -0.08, rotation: -0.18, duration: 0.14, ease: 'power1.out' },
    { x: 0, y: 0, rotation: 0, duration: 0.46, ease: 'power2.out' },
  ];

  gsap.set(furadeira, { transformOrigin: '64.1% 98.9%', x: 0, y: 0, rotation: 0 });
  linha.to(furadeira, { keyframes: vibracao, ease: 'none' }, inicio);
}

function agendarSom(linha, seletor, tempo) {
  const audio = document.querySelector(seletor);
  if (!audio || !temFonteDeAudio(audio)) return;
  linha.call(() => {
    audio.currentTime = 0;
    const toque = audio.play();
    if (toque) toque.catch(() => {});
  }, null, tempo);
}

function pararSom(seletor) {
  const audio = document.querySelector(seletor);
  if (!audio || !temFonteDeAudio(audio)) return;
  audio.pause();
  audio.currentTime = 0;
}

function temFonteDeAudio(audio) {
  return Boolean(audio.getAttribute('src') || audio.querySelector('source[src]'));
}

function observarReducaoDeMovimento(linha, dim, lampada, simbolos, textos, luminaria) {
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');

  const concluir = () => {
    linha.progress(1).kill();
    gsap.set([dim, lampada, simbolos], { opacity: 0 });
    gsap.set(textos, { opacity: 1, y: 0, clearProps: 'transform' });
    gsap.set('[data-chamada-titulo], [data-chamada-subtitulo]', {
      opacity: 1,
      y: 0,
      clearProps: 'transform',
    });
    gsap.set(lampada, { rotation: 0, opacity: luminaria ? 0.42 : 0 });
    if (luminaria) gsap.set(luminaria, { rotation: 0 });
    gsap.set('[data-luminaria-apagada]', { opacity: 0 });
    gsap.set('[data-furadeira]', { x: 0, y: 0, rotation: 0 });
    pararSom('[data-som-furadeira]');
    document.documentElement.classList.add('reduce-motion');
    document.documentElement.dataset.abertura = 'concluida';
  };

  if (media.matches) concluir();
  media.addEventListener('change', (evento) => {
    if (evento.matches) concluir();
  });
}
