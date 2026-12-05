import './styles/main.css';
import { iniciarSequenciaDeAbertura, prepararCena } from './js/animations.js';
import { iniciarNavegacao } from './js/navigation.js';

document.documentElement.setAttribute('data-script', 'ok');

const imagem = document.querySelector('[data-cena-imagem]');

iniciarNavegacao();

async function iniciar() {
  try {
    await quandoAImagemEstiverPronta(imagem);
    if (!imagem?.naturalWidth) {
      document.documentElement.classList.add('reduce-motion');
      return;
    }
    prepararCena(imagem);
    iniciarSequenciaDeAbertura();
  } catch (erro) {
    console.error(erro);
    document.documentElement.classList.add('reduce-motion');
  }
}

function quandoAImagemEstiverPronta(img) {
  if (img?.complete) return Promise.resolve();
  return new Promise((resolver) => {
    img.addEventListener('load', resolver, { once: true });
    img.addEventListener('error', resolver, { once: true });
  });
}

iniciar();
