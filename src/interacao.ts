import * as THREE from 'three';
import { XRScene } from './scene';
import { Montagem } from './montagem';

function acharMaisPerto(raio: THREE.Ray, objetos: THREE.Object3D[], folga: number) {
  let melhor: THREE.Object3D | null = null;
  let menorDistancia = 1000;
  const ponto = new THREE.Vector3();

  for (let i = 0; i < objetos.length; i++) {
    const caixa = new THREE.Box3().setFromObject(objetos[i]);
    caixa.expandByScalar(folga);
    if (raio.intersectBox(caixa, ponto) !== null) {
      const distancia = raio.origin.distanceTo(ponto);
      if (distancia < menorDistancia) {
        menorDistancia = distancia;
        melhor = objetos[i];
      }
    }
  }
  return melhor;
}

export class Interacao {
  xr: XRScene;
  montagem: Montagem;
  aoMudar: () => void;
  selecionada: THREE.Mesh | null = null;
  alvos: THREE.Mesh[] = [];

  constructor(xr: XRScene, montagem: Montagem, aoMudar: () => void) {
    this.xr = xr;
    this.montagem = montagem;
    this.aoMudar = aoMudar;
  }

  pecasNaBancada() {
    const pecas: THREE.Mesh[] = [];
    for (let i = 0; i < this.xr.disjuntores.length; i++) {
      if (this.xr.disjuntores[i].parent === this.xr.tampo) {
        pecas.push(this.xr.disjuntores[i]);
      }
    }
    if (this.xr.barramento.parent === this.xr.tampo) {
      pecas.push(this.xr.barramento);
    }
    for (let i = 0; i < this.xr.fios.length; i++) {
      if (this.xr.fios[i].parent === this.xr.tampo) {
        pecas.push(this.xr.fios[i]);
      }
    }
    return pecas;
  }

  pintar(peca: THREE.Mesh, cor: number) {
    const material = peca.material as THREE.MeshStandardMaterial;
    material.emissive.setHex(cor);
  }

  desmarcar() {
    if (this.selecionada !== null) {
      this.pintar(this.selecionada, 0x000000);
    }
    this.selecionada = null;
    this.alvos = [];
    this.montagem.esconderAlvos();
  }

  selecionar(peca: THREE.Mesh) {
    this.desmarcar();
    this.selecionada = peca;
    this.pintar(peca, 0x665500);
    this.alvos = this.montagem.alvosPara(peca);
  }

  clicar(raio: THREE.Ray) {
    const alvo = acharMaisPerto(raio, this.alvos, 0.004);
    const peca = acharMaisPerto(raio, this.pecasNaBancada(), 0.006);
    const botao = acharMaisPerto(raio, [this.xr.botaoReiniciar], 0.005);

    if (this.selecionada !== null && alvo !== null) {
      this.colocar(this.selecionada, alvo as THREE.Mesh);
    } else if (botao !== null) {
      this.desmarcar();
      this.montagem.reiniciar();
    } else if (peca !== null) {
      this.selecionar(peca as THREE.Mesh);
    } else {
      this.desmarcar();
      this.montagem.mensagem = 'Mire numa peça e aperte o gatilho';
    }
    this.aoMudar();
  }

  colocar(peca: THREE.Mesh, alvo: THREE.Mesh) {
    const tipo = peca.userData.tipo;
    this.desmarcar();

    if (tipo === 'disjuntor') {
      this.montagem.encaixarDisjuntor(peca, alvo.userData.indice);
    }
    if (tipo === 'barramento') {
      this.montagem.colocarBarramento();
    }
    if (tipo === 'fio') {
      this.montagem.ligarFio(peca, alvo);
    }
  }

  clicarComControle(controle: THREE.Object3D) {
    const origem = new THREE.Vector3();
    controle.getWorldPosition(origem);
    const rotacao = new THREE.Matrix4().extractRotation(controle.matrixWorld);
    const direcao = new THREE.Vector3(0, 0, -1).applyMatrix4(rotacao);
    this.clicar(new THREE.Ray(origem, direcao));
  }

  clicarNaTela(x: number, y: number, tela: HTMLCanvasElement) {
    const caixa = tela.getBoundingClientRect();
    const ponto = new THREE.Vector2(
      ((x - caixa.left) / caixa.width) * 2 - 1,
      -((y - caixa.top) / caixa.height) * 2 + 1
    );
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(ponto, this.xr.camera);
    this.clicar(raycaster.ray);
  }
}

export function criarRaio() {
  const geometria = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0, -1),
  ]);
  const material = new THREE.LineBasicMaterial({ color: 0x38bdf8 });
  const linha = new THREE.Line(geometria, material);
  linha.name = 'raio';
  return linha;
}
