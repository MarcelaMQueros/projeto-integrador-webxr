import * as THREE from 'three';
import { Montagem } from './montagem';

const LARGURA_PX = 640;
const ALTURA_PX = 360;
const LETRAS_POR_LINHA = 30;

export class Placar {
  malha: THREE.Mesh;
  tela: HTMLCanvasElement;
  pincel: CanvasRenderingContext2D;
  textura: THREE.CanvasTexture;

  constructor() {
    this.tela = document.createElement('canvas');
    this.tela.width = LARGURA_PX;
    this.tela.height = ALTURA_PX;

    const contexto = this.tela.getContext('2d');
    if (contexto === null) {
      throw new Error('Navegador sem canvas 2d para o placar');
    }
    this.pincel = contexto;

    this.textura = new THREE.CanvasTexture(this.tela);
    this.textura.minFilter = THREE.LinearFilter;
    this.textura.generateMipmaps = false;

    const geometria = new THREE.PlaneGeometry(0.6, 0.34);
    const material = new THREE.MeshBasicMaterial({ map: this.textura });
    this.malha = new THREE.Mesh(geometria, material);
    this.malha.name = 'placar';
  }

  quebrarTexto(texto: string) {
    const palavras = texto.split(' ');
    const linhas: string[] = [];
    let atual = '';
    for (let i = 0; i < palavras.length; i++) {
      if ((atual + ' ' + palavras[i]).length > LETRAS_POR_LINHA && atual !== '') {
        linhas.push(atual);
        atual = palavras[i];
      } else if (atual === '') {
        atual = palavras[i];
      } else {
        atual = atual + ' ' + palavras[i];
      }
    }
    linhas.push(atual);
    return linhas;
  }

  desenhar(montagem: Montagem) {
    let corDeFundo = '#0b1220';
    if (montagem.fechado) {
      corDeFundo = '#052e16';
    }
    this.pincel.fillStyle = corDeFundo;
    this.pincel.fillRect(0, 0, LARGURA_PX, ALTURA_PX);

    this.pincel.fillStyle = '#38bdf8';
    this.pincel.fillRect(0, 0, LARGURA_PX, 8);

    this.pincel.fillStyle = '#ffd166';
    this.pincel.font = 'bold 36px sans-serif';
    this.pincel.fillText('Quadro elétrico', 24, 58);

    this.pincel.fillStyle = '#ffffff';
    this.pincel.font = '28px sans-serif';
    const linhas = this.quebrarTexto(montagem.mensagem);
    let y = 110;
    for (let i = 0; i < linhas.length; i++) {
      this.pincel.fillText(linhas[i], 24, y);
      y += 36;
    }

    this.pincel.fillStyle = '#94a3b8';
    this.pincel.font = '26px sans-serif';
    this.pincel.fillText('Disjuntores: ' + montagem.disjuntoresColocados() + ' de 3', 24, 235);
    let barramento = 0;
    if (montagem.barramentoColocado()) {
      barramento = 1;
    }
    this.pincel.fillText('Barramento: ' + barramento + ' de 1', 24, 275);
    this.pincel.fillText('Fios: ' + montagem.fiosLigados() + ' de 6', 24, 315);

    this.textura.needsUpdate = true;
  }
}
