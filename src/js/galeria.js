import { trabalhos } from '../data/trabalhos.js';

const PASTA_FOTOS = '/images/trabalhos/';
const PASTA_VIDEOS = '/videos/trabalhos/';

const MENSAGENS = {
  todos: 'Os trabalhos realizados em fotografia e vídeo serão publicados neste espaço.',
  foto: 'As fotografias dos trabalhos realizados serão publicadas neste espaço.',
  video: 'Os vídeos dos trabalhos realizados serão publicados neste espaço.',
};

const ICONE_REPRODUZIR = `
  <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <circle cx="32" cy="32" r="30" fill="rgba(9, 9, 11, 0.55)" stroke="#f6f3ee" stroke-width="1.5"></circle>
    <path d="M27 20.5v23l18.5-11.5z" fill="#f6f3ee"></path>
  </svg>
`;

let filtroAtual = 'todos';
let itensAtuais = [];
let dialogo;
let fotoVisor;
let videoVisor;
let tituloVisor;

export function iniciarGaleria() {
  const raiz = document.querySelector('[data-galeria]');
  if (!raiz || raiz.dataset.pronta === 'sim') return;
  raiz.dataset.pronta = 'sim';
  preparar(raiz);
  apresentarTrabalhos(trabalhos);
}

export function apresentarTrabalhos(lista) {
  const raiz = document.querySelector('[data-galeria]');
  if (!raiz) return;
  itensAtuais = normalizar(lista);
  desenhar(raiz);
  aplicarFiltro(raiz, filtroAtual);
}

function preparar(raiz) {
  raiz.querySelector('.galeria__filtros')?.addEventListener('click', (evento) => {
    const botao = evento.target.closest('[data-filtro]');
    if (!botao || !raiz.contains(botao)) return;
    aplicarFiltro(raiz, botao.dataset.filtro);
  });

  raiz.querySelector('[data-galeria-grade]')?.addEventListener('click', (evento) => {
    const botao = evento.target.closest('[data-galeria-item]');
    if (!botao) return;
    const item = itensAtuais[Number(botao.dataset.indice)];
    if (item) abrir(item);
  });

  dialogo = raiz.querySelector('[data-visor]');
  if (!dialogo) return;
  fotoVisor = dialogo.querySelector('[data-visor-foto]');
  videoVisor = dialogo.querySelector('[data-visor-video]');
  tituloVisor = dialogo.querySelector('[data-visor-titulo]');
  document.body.append(dialogo);
  dialogo.addEventListener('close', encerrar);
  dialogo.addEventListener('click', (evento) => {
    if (evento.target === dialogo) dialogo.close();
  });
  dialogo.querySelector('[data-visor-fechar]')?.addEventListener('click', () => dialogo.close());
}

function desenhar(raiz) {
  const grade = raiz.querySelector('[data-galeria-grade]');
  if (!grade) return;
  const fragmento = document.createDocumentFragment();
  itensAtuais.forEach((item, indice) => fragmento.append(criarItem(item, indice)));
  grade.replaceChildren(fragmento);
}

function aplicarFiltro(raiz, filtro) {
  if (!MENSAGENS[filtro]) return;
  filtroAtual = filtro;
  let visiveis = 0;
  raiz.querySelectorAll('[data-galeria-item]').forEach((botao) => {
    const item = itensAtuais[Number(botao.dataset.indice)];
    const mostra = filtro === 'todos' || item?.tipo === filtro;
    const cartao = botao.closest('li');
    if (cartao) cartao.hidden = !mostra;
    if (mostra) visiveis += 1;
  });

  const vazio = raiz.querySelector('[data-galeria-vazio]');
  if (vazio) {
    vazio.textContent = MENSAGENS[filtro];
    vazio.hidden = visiveis > 0;
  }

  raiz.querySelectorAll('[data-filtro]').forEach((botao) => {
    botao.setAttribute('aria-pressed', String(botao.dataset.filtro === filtro));
  });
}

function abrir(item) {
  if (!dialogo || !fotoVisor || !videoVisor || !tituloVisor) return;

  tituloVisor.textContent = item.alt;
  if (item.tipo === 'foto') {
    pararVideo(videoVisor);
    videoVisor.hidden = true;
    fotoVisor.alt = item.alt;
    fotoVisor.src = item.src;
    fotoVisor.hidden = false;
  } else {
    fotoVisor.hidden = true;
    fotoVisor.removeAttribute('src');
    fotoVisor.alt = '';
    videoVisor.hidden = false;
    videoVisor.preload = 'metadata';
    if (item.poster) videoVisor.poster = item.poster;
    else videoVisor.removeAttribute('poster');
    videoVisor.src = item.src;
  }

  if (!dialogo.open) dialogo.showModal();
}

function encerrar() {
  if (fotoVisor) {
    fotoVisor.hidden = true;
    fotoVisor.removeAttribute('src');
    fotoVisor.alt = '';
  }
  if (videoVisor) pararVideo(videoVisor);
}

function pararVideo(video) {
  video.pause();
  video.removeAttribute('src');
  video.removeAttribute('poster');
  video.preload = 'none';
  video.load();
  video.hidden = true;
}

function criarItem(item, indice) {
  const cartao = document.createElement('li');
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'galeria__abrir';
  botao.dataset.galeriaItem = '';
  botao.dataset.indice = String(indice);
  botao.setAttribute(
    'aria-label',
    item.tipo === 'video' ? `Reproduzir vídeo: ${item.alt}` : `Ampliar fotografia: ${item.alt}`,
  );

  const quadro = document.createElement('span');
  quadro.className = 'galeria__quadro';

  const miniatura = item.tipo === 'foto' ? item.miniatura || item.src : item.poster;
  if (miniatura) {
    const imagem = document.createElement('img');
    imagem.src = miniatura;
    imagem.alt = '';
    imagem.loading = 'lazy';
    imagem.decoding = 'async';
    if (item.largura) imagem.width = item.largura;
    if (item.altura) imagem.height = item.altura;
    imagem.sizes = '(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw';
    quadro.append(imagem);
  } else {
    quadro.classList.add('galeria__quadro--sem-imagem');
  }

  if (item.tipo === 'video') {
    const reproduzir = document.createElement('span');
    reproduzir.className = 'galeria__reproduzir';
    reproduzir.innerHTML = ICONE_REPRODUZIR;
    quadro.append(reproduzir);
  }

  const legenda = document.createElement('span');
  legenda.className = 'galeria__legenda';
  legenda.textContent = item.alt;

  botao.append(quadro, legenda);
  cartao.append(botao);
  return cartao;
}

function normalizar(lista) {
  if (!Array.isArray(lista)) return [];
  return lista.filter(itemValido).map((item) => ({
    tipo: item.tipo,
    src: item.src,
    alt: item.alt.trim(),
    largura: medida(item.largura),
    altura: medida(item.altura),
    miniatura: item.tipo === 'foto' && caminhoDeFoto(item.miniatura) ? item.miniatura : '',
    poster: item.tipo === 'video' && caminhoDeFoto(item.poster) ? item.poster : '',
  }));
}

function itemValido(item) {
  if (!item || typeof item.alt !== 'string' || item.alt.trim() === '') return false;
  if (item.tipo === 'foto') return caminhoDeFoto(item.src);
  if (item.tipo === 'video') return caminhoDeVideo(item.src);
  return false;
}

function caminhoDeFoto(src) {
  return caminhoLocal(src, PASTA_FOTOS);
}

function caminhoDeVideo(src) {
  return caminhoLocal(src, PASTA_VIDEOS);
}

function caminhoLocal(src, pasta) {
  if (typeof src !== 'string' || !src.startsWith(pasta)) return false;
  if (src.includes('..') || src.includes('\\') || src.includes('://')) return false;
  return src.length > pasta.length;
}

function medida(valor) {
  const numero = Number(valor);
  if (!Number.isInteger(numero) || numero <= 0) return 0;
  return numero;
}
