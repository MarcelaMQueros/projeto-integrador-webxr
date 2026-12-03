import * as THREE from 'three';
import { XRScene, xDaVaga, FRENTE_DO_TRILHO } from './scene';
import { trocarDePai } from './hierarquia';

export class Montagem {
  mensagem = 'Mire numa peça e aperte o gatilho';
  fechado = false;
  xr: XRScene;

  constructor(xr: XRScene) {
    this.xr = xr;
  }

  vagaLivre(indice: number) {
    for (let i = 0; i < this.xr.disjuntores.length; i++) {
      if (this.xr.disjuntores[i].userData.vaga === indice) {
        return false;
      }
    }
    return true;
  }

  vagasUsadas() {
    const usadas: number[] = [];
    for (let i = 0; i < this.xr.disjuntores.length; i++) {
      const vaga = this.xr.disjuntores[i].userData.vaga;
      if (vaga >= 0) {
        usadas.push(vaga);
      }
    }
    usadas.sort((a, b) => a - b);
    return usadas;
  }

  disjuntoresColocados() {
    return this.vagasUsadas().length;
  }

  estaoJuntos() {
    const usadas = this.vagasUsadas();
    if (usadas.length < 3) {
      return false;
    }
    return usadas[1] - usadas[0] === 1 && usadas[2] - usadas[1] === 1;
  }

  fiosLigados() {
    let total = 0;
    for (let i = 0; i < this.xr.fios.length; i++) {
      if (this.xr.fios[i].userData.borne !== null) {
        total++;
      }
    }
    return total;
  }

  barramentoColocado() {
    return this.xr.barramento.userData.encaixado === true;
  }

  alvosPara(peca: THREE.Mesh) {
    const alvos: THREE.Mesh[] = [];

    if (peca.userData.tipo === 'disjuntor') {
      for (let i = 0; i < this.xr.vagas.length; i++) {
        if (this.vagaLivre(i)) {
          alvos.push(this.xr.vagas[i]);
        }
      }
      this.mensagem = 'Escolha uma vaga verde no trilho';
    }

    if (peca.userData.tipo === 'barramento') {
      if (this.estaoJuntos()) {
        const menor = this.vagasUsadas()[0];
        this.xr.vagaBarramento.position.x = xDaVaga(menor + 1);
        alvos.push(this.xr.vagaBarramento);
        this.mensagem = 'Escolha o lugar verde embaixo dos disjuntores';
      } else {
        this.mensagem = 'Primeiro coloque os 3 disjuntores, um do lado do outro';
      }
    }

    if (peca.userData.tipo === 'fio') {
      for (let i = 0; i < this.xr.bornes.length; i++) {
        const borne = this.xr.bornes[i];
        const disjuntor = borne.parent as THREE.Mesh;
        if (disjuntor.userData.vaga >= 0 && borne.userData.fio === null) {
          alvos.push(borne);
        }
      }
      if (alvos.length > 0) {
        this.mensagem = 'Escolha um borne verde';
      } else {
        this.mensagem = 'Coloque um disjuntor no trilho antes dos fios';
      }
    }

    for (let i = 0; i < alvos.length; i++) {
      alvos[i].visible = true;
    }
    return alvos;
  }

  esconderAlvos() {
    for (let i = 0; i < this.xr.vagas.length; i++) {
      this.xr.vagas[i].visible = false;
    }
    this.xr.vagaBarramento.visible = false;
    for (let i = 0; i < this.xr.bornes.length; i++) {
      this.xr.bornes[i].visible = false;
    }
  }

  encaixarDisjuntor(disjuntor: THREE.Mesh, indiceDaVaga: number) {
    const vaga = this.xr.vagas[indiceDaVaga];

    trocarDePai(disjuntor, this.xr.trilho);
    disjuntor.position.copy(vaga.position);
    disjuntor.rotation.set(0, 0, 0);
    disjuntor.userData.vaga = indiceDaVaga;

    this.mensagem = disjuntor.name + ' colocado no trilho';
    this.verificar();
  }

  colocarBarramento() {
    const barramento = this.xr.barramento;

    if (!this.estaoJuntos()) {
      this.mensagem = 'Primeiro coloque os 3 disjuntores, um do lado do outro';
      return;
    }

    const menor = this.vagasUsadas()[0];
    trocarDePai(barramento, this.xr.trilho);
    barramento.position.set(xDaVaga(menor + 1), -0.046, FRENTE_DO_TRILHO + 0.02);
    barramento.rotation.set(0, 0, 0);
    barramento.userData.encaixado = true;

    this.mensagem = 'Barramento colocado no trilho';
    this.verificar();
  }

  ligarFio(fio: THREE.Mesh, borne: THREE.Mesh) {
    const disjuntor = borne.parent as THREE.Object3D;

    trocarDePai(fio, disjuntor);
    fio.position.set(borne.position.x, borne.position.y, borne.position.z + 0.075);
    fio.rotation.set(Math.PI / 2, 0, 0);
    fio.userData.borne = borne;
    borne.userData.fio = fio;

    this.mensagem = fio.name + ' ligado no ' + disjuntor.name;
    this.verificar();
  }

  colocarDisjuntor(indice: number) {
    const disjuntor = this.xr.disjuntores[indice];
    if (disjuntor.userData.vaga >= 0) {
      this.mensagem = disjuntor.name + ' já está no trilho';
      return;
    }
    for (let i = 0; i < this.xr.vagas.length; i++) {
      if (this.vagaLivre(i)) {
        this.encaixarDisjuntor(disjuntor, i);
        return;
      }
    }
  }

  colocarFio(indice: number) {
    const fio = this.xr.fios[indice];
    if (fio.userData.borne !== null) {
      this.mensagem = fio.name + ' já está ligado';
      return;
    }
    const alvos = this.alvosPara(fio);
    this.esconderAlvos();
    if (alvos.length > 0) {
      this.ligarFio(fio, alvos[0]);
    }
  }

  verificar() {
    this.fechado =
      this.disjuntoresColocados() === 3 &&
      this.estaoJuntos() &&
      this.barramentoColocado() &&
      this.fiosLigados() === 6;

    for (let i = 0; i < this.xr.leds.length; i++) {
      const material = this.xr.leds[i].material as THREE.MeshStandardMaterial;
      if (this.fechado) {
        material.color.setHex(0x22c55e);
        material.emissive.setHex(0x22c55e);
      } else {
        material.color.setHex(0x374151);
        material.emissive.setHex(0x000000);
      }
    }

    if (this.fechado) {
      this.mensagem = 'Circuito fechado!';
    }
  }

  reiniciar() {
    const pecas: THREE.Mesh[] = [];
    for (let i = 0; i < this.xr.disjuntores.length; i++) {
      pecas.push(this.xr.disjuntores[i]);
    }
    pecas.push(this.xr.barramento);
    for (let i = 0; i < this.xr.fios.length; i++) {
      pecas.push(this.xr.fios[i]);
    }

    for (let i = 0; i < pecas.length; i++) {
      const peca = pecas[i];
      this.xr.tampo.add(peca);
      peca.position.copy(peca.userData.repouso);
      peca.rotation.copy(peca.userData.giroRepouso);
      const material = peca.material as THREE.MeshStandardMaterial;
      material.emissive.setHex(0x000000);
    }

    for (let i = 0; i < this.xr.disjuntores.length; i++) {
      this.xr.disjuntores[i].userData.vaga = -1;
    }
    for (let i = 0; i < this.xr.fios.length; i++) {
      this.xr.fios[i].userData.borne = null;
    }
    for (let i = 0; i < this.xr.bornes.length; i++) {
      this.xr.bornes[i].userData.fio = null;
    }
    this.xr.barramento.userData.encaixado = false;

    this.esconderAlvos();
    this.verificar();
    this.mensagem = 'Tudo de volta na bancada';
  }
}
