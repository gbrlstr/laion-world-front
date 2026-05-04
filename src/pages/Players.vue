<script setup>
import { usePlayersStore } from "@/stores/players";
import { useGlobalStore } from "@/stores/global";

const playersStore = usePlayersStore();
const globalStore = useGlobalStore();
</script>

<template>
  <div class="players-page">
    <div class="players-ui-layout">
      <!-- Left Sidebar: Player List -->
      <aside class="sidebar-left">
        <header class="header-section">
          <h1 class="title">NOSSOS <span class="highlight">CRAQUES</span></h1>
          <p class="subtitle">SELECIONE UM ATLETA</p>
        </header>

        <div class="list-container">
          <div class="players-list-v">
            <button v-for="player in playersStore.allPlayers" :key="player.id" class="player-item"
              :class="{ active: playersStore.selectedPlayerId === player.id }"
              @click="playersStore.selectPlayer(player.id)">
              <div class="item-number">{{ player.number }}</div>
              <div class="item-info">
                <div class="item-name">{{ player.name }}</div>
                <div class="item-pos">{{ player.position }}</div>
              </div>
            </button>
          </div>
        </div>
      </aside>

      <!-- Right Side: Player Details -->
      <aside class="sidebar-right">
        <Transition name="details-slide" mode="out-in">
          <div v-if="playersStore.selectedPlayer" :key="playersStore.selectedPlayer.id" class="details-panel">
            <div class="details-header">
              <span class="category-tag">Destaque</span>
              <h2 class="player-full-name">{{ playersStore.selectedPlayer.name }}</h2>
            </div>

            <div class="stats-box">
              <div class="stat-row">
                <span class="label">POSIÇÃO</span>
                <span class="value">{{ playersStore.selectedPlayer.position }}</span>
              </div>
              <div class="stat-row">
                <span class="label">NÚMERO</span>
                <span class="value">#{{ playersStore.selectedPlayer.number }}</span>
              </div>
            </div>

            <div class="decoration-elements">
              <div class="large-number">{{ playersStore.selectedPlayer.number }}</div>
            </div>
          </div>
        </Transition>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.players-page {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 5;
  padding: 2rem 4rem;
}

.players-ui-layout {
  display: flex;
  justify-content: space-between;
  height: 100%;
  width: 100%;
}

.sidebar-left {
  pointer-events: auto;
  width: 280px;
  /* max-height: calc(100% - 16rem); */
  overflow: hidden;
  /* Constraint height to avoid footer */
  display: flex;
  flex-direction: column;
}

.sidebar-right {
  pointer-events: auto;
  width: 320px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding-bottom: 6rem;
}

/* Sidebar Left Styles */
.header-section {
  margin-top: 4rem;
}

.title {
  color: white;
  font-size: 2.5rem;
  font-weight: 900;
  font-style: italic;
  line-height: 0.9;
  letter-spacing: -2px;
}

.highlight {
  color: var(--color-fortaleza-red);
}

.subtitle {
  color: var(--color-marine-50);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 2px;
  margin-top: 0.5rem;
}

.list-container {
  flex: 1;
  overflow: hidden;
  position: relative;
  mask-image: linear-gradient(to bottom, transparent, black 2%, black 98%, transparent);
}

.players-list-v {
  height: 100%;
  overflow-y: auto;
  padding: 1rem 0;
  padding-right: 8px;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  scrollbar-width: thin;
  scrollbar-color: var(--color-fortaleza-red) rgba(255, 255, 255, 0.05);
}

.players-list-v::-webkit-scrollbar {
  width: 3px;
}

.players-list-v::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
}

.players-list-v::-webkit-scrollbar-thumb {
  background: var(--color-fortaleza-red);
}

.player-item {
  width: 250px;
  background: rgba(2, 12, 27, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.05);
  padding: 0.5rem 0.8rem;
  display: flex;
  align-items: center;
  gap: 0.8rem;
  cursor: pointer;
  transition: all 0.3s ease;
  clip-path: polygon(0 0, 100% 0, 96% 100%, 0 100%);
  text-align: left;
}

.player-item:hover {
  background: rgba(2, 12, 27, 0.8);
  border-color: rgba(255, 255, 255, 0.2);
  transform: translateX(10px);
}

.player-item.active {
  background: var(--color-fortaleza-red);
  border-color: var(--color-fortaleza-red);
  transform: translateX(15px);
}

.item-number {
  font-size: 1.25rem;
  font-weight: 900;
  font-style: italic;
  color: white;
  opacity: 0.5;
  width: 30px;
}

.player-item.active .item-number {
  opacity: 1;
}

.item-name {
  color: white;
  font-weight: 700;
  font-size: 0.9rem;
  text-transform: uppercase;
}

.item-pos {
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.65rem;
  text-transform: uppercase;
}

.sidebar-right {
  /* Alinhado via grid, removido styles redundantes */
}

.details-panel {
  background: rgba(2, 12, 27, 0.8);
  backdrop-filter: blur(10px);
  border-right: 4px solid var(--color-fortaleza-red);
  padding: 2.5rem;
  position: relative;
  overflow: hidden;
}

.category-tag {
  color: var(--color-fortaleza-red);
  font-size: 0.7rem;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 3px;
}

.player-full-name {
  color: white;
  font-size: 3rem;
  font-weight: 900;
  font-style: italic;
  text-transform: uppercase;
  line-height: 1;
  margin-top: 0.5rem;
}

.stats-box {
  margin-top: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.stat-row {
  display: flex;
  flex-direction: column;
}

.label {
  color: rgba(255, 255, 255, 0.4);
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 1px;
}

.value {
  color: white;
  font-size: 1.1rem;
  font-weight: 800;
  text-transform: uppercase;
}

.decoration-elements {
  position: absolute;
  top: -20px;
  right: -20px;
  opacity: 0.05;
  pointer-events: none;
}

.large-number {
  font-size: 10rem;
  font-weight: 900;
  font-style: italic;
  color: white;
}

/* Animations */
.details-slide-enter-active,
.details-slide-leave-active {
  transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}

.details-slide-enter-from {
  opacity: 0;
  transform: translateX(100px);
}

.details-slide-leave-to {
  opacity: 0;
  transform: translateX(50px);
}

/* Responsiveness */
@media (max-width: 1024px) {
  .players-page {
    padding: 2rem;
  }

  .sidebar-left {
    width: 240px;
  }

  .sidebar-right {
    width: 280px;
  }

  .title {
    font-size: 2rem;
  }

  .player-full-name {
    font-size: 2.2rem;
  }
}

@media (max-width: 768px) {
  .players-page {
    padding: 1rem;
    padding-top: 5rem;
    /* Space for a possible header */
  }

  .players-ui-layout {
    flex-direction: column;
    justify-content: space-between;
  }

  .sidebar-left {
    width: 100%;
    max-height: 250px;
    margin-bottom: 1rem;
    margin-top: -2.3rem;
  }

  .header-section {
    margin-top: 1rem;
  }

  .title {
    font-size: 1.5rem;
    text-align: center;
  }

  .subtitle {
    text-align: center;
  }

  .list-container {
    mask-image: linear-gradient(to right, transparent, black 5%, black 95%, transparent);
  }

  .players-list-v {
    flex-direction: row;
    overflow-x: auto;
    overflow-y: hidden;
    padding: 1rem 0;
    gap: 1rem;
    scrollbar-width: none;
  }

  .players-list-v::-webkit-scrollbar {
    display: none;
  }

  .player-item {
    width: 160px;
    flex-shrink: 0;
    transform: none !important;
    padding: 0.8rem;
    clip-path: polygon(0 0, 100% 0, 92% 100%, 0 100%);
  }

  .sidebar-right {
    width: 100%;
    padding-bottom: 2rem;
  }

  .details-panel {
    padding: 1.5rem;
    border-right: none;
    border-top: 4px solid var(--color-fortaleza-red);
    background: rgba(2, 12, 27, 0.9);
  }

  .player-full-name {
    font-size: 1.8rem;
  }

  .stats-box {
    margin-top: 1.5rem;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 1.5rem;
  }

  .stat-row {
    flex: 1 1 100px;
  }

  .large-number {
    font-size: 5rem;
  }
}

@media (max-height: 700px) and (min-width: 769px) {
  .sidebar-left {
    max-height: calc(100% - 10rem);
  }
}
</style>
