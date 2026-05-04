<script setup>
import { usePlayersStore } from "@/stores/players";
import { useGlobalStore } from "@/stores/global";

const playersStore = usePlayersStore();
const globalStore = useGlobalStore();
</script>

<template>
  <div class="players-page">
    <div class="players-ui">
      <header class="players-header">
        <h1 class="text-white text-4xl font-black uppercase italic tracking-tighter">
          Nossos <span class="text-fortaleza-red">Craques</span>
        </h1>
        <p class="text-marine-300 text-sm mt-1">Selecione um jogador para visualizar o modelo 3D</p>
      </header>

      <div class="players-list-container mt-8">
        <div class="players-list">
          <button
            v-for="player in playersStore.allPlayers"
            :key="player.id"
            class="player-card"
            :class="{ active: playersStore.selectedPlayerId === player.id }"
            @click="playersStore.selectPlayer(player.id)"
          >
            <div class="player-number">{{ player.number }}</div>
            <div class="player-info">
              <span class="player-name">{{ player.name }}</span>
              <span class="player-pos">{{ player.position }}</span>
            </div>
          </button>
        </div>
      </div>

      <Transition name="fade-up">
        <div v-if="playersStore.selectedPlayer" :key="playersStore.selectedPlayer.id" class="player-details">
          <div class="details-content bg-marine-900/80 backdrop-blur-md border-l-4 border-fortaleza-red p-6">
            <span class="text-fortaleza-red font-bold text-xs uppercase tracking-widest">Destaque</span>
            <h2 class="text-white text-5xl font-black uppercase italic">{{ playersStore.selectedPlayer.name }}</h2>
            <div class="flex gap-6 mt-4">
              <div class="stat">
                <span class="stat-label">Posição</span>
                <span class="stat-value">{{ playersStore.selectedPlayer.position }}</span>
              </div>
              <div class="stat">
                <span class="stat-label">Número</span>
                <span class="stat-value">{{ playersStore.selectedPlayer.number }}</span>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.players-page {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 5;
  display: flex;
  flex-direction: column;
  padding: calc(var(--cell-y) * 2) calc(var(--cell-x) * 2);
  padding-bottom: calc(var(--cell-y) * 5); 
}

.players-ui {
  pointer-events: none;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.players-header,
.players-list,
.player-details {
  pointer-events: auto;
}

.player-details {
  max-width: 450px;
  margin-top: auto;
}

.players-list-container {
  width: 100%;
  position: relative;
  /* Efeito de fade nas bordas para indicar continuidade */
  mask-image: linear-gradient(to right, transparent, black 5%, black 95%, transparent);
}

.players-list {
  display: flex;
  gap: 1rem;
  overflow-x: auto;
  padding: 1rem 2rem;
  padding-bottom: 2rem;
  scrollbar-width: thin;
  scrollbar-color: var(--color-fortaleza-red) transparent;
}

/* Scrollbar customizada para Webkit (Chrome/Safari) */
.players-list::-webkit-scrollbar {
  height: 4px;
}
.players-list::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
}
.players-list::-webkit-scrollbar-thumb {
  background: var(--color-fortaleza-red);
  border-radius: 10px;
}

.player-card {
  flex: 0 0 auto; /* Impede que os cards diminuam */
  min-width: 180px;
  background: rgba(2, 12, 27, 0.7);
  backdrop-filter: blur(4px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 0.8rem 1.2rem;
  display: flex;
  align-items: center;
  gap: 0.8rem;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  clip-path: polygon(0 0, 100% 0, 92% 100%, 0 100%);
}

.player-card:hover {
  background: rgba(2, 12, 27, 0.9);
  border-color: var(--color-fortaleza-red);
  transform: translateY(-5px);
}

.player-card.active {
  background: var(--color-fortaleza-red);
  border-color: var(--color-fortaleza-red);
  color: white;
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(225, 37, 27, 0.3);
}

.player-number {
  font-size: 1.5rem;
  font-weight: 900;
  font-style: italic;
  opacity: 0.5;
}

.player-card.active .player-number {
  opacity: 1;
}

.player-info {
  display: flex;
  flex-direction: column;
  text-align: left;
}

.player-name {
  font-weight: 700;
  text-transform: uppercase;
}

.player-pos {
  font-size: 0.7rem;
  opacity: 0.7;
  text-transform: uppercase;
}

.stat-label {
  display: block;
  font-size: 0.7rem;
  color: var(--color-marine-300);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.stat-value {
  display: block;
  font-size: 1.2rem;
  font-weight: 700;
  color: white;
  text-transform: uppercase;
}

.fade-up-enter-active,
.fade-up-leave-active {
  transition: all 0.5s ease-out;
}

.fade-up-enter-from {
  opacity: 0;
  transform: translateY(30px);
}

.fade-up-leave-to {
  opacity: 0;
  transform: translateY(-30px);
}
</style>
