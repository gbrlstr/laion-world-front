<script setup>
import { useGlobalStore } from "@/stores/global";
import StandingsTable from "@/components/campeonato/StandingsTable.vue";
import MatchesList from "@/components/campeonato/MatchesList.vue";

const globalStore = useGlobalStore();
</script>

<template>
  <div class="campeonato-page">
    <div class="campeonato-ui-layout">
      <!-- Left Side: Table -->
      <aside class="sidebar-left">
        <StandingsTable />
      </aside>

      <!-- Right Side: Matches -->
      <aside class="sidebar-right">
        <MatchesList />
      </aside>
    </div>
  </div>
</template>

<style scoped>
.campeonato-page {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 5;
  padding: 6rem 4rem 2rem 4rem; /* Top padding to avoid header */
  overflow: hidden;
}

.campeonato-ui-layout {
  display: flex;
  justify-content: space-between;
  gap: 2rem;
  height: 100%;
  width: 100%;
}

.sidebar-left {
  pointer-events: auto;
  flex: 1;
  max-width: 65%;
  display: flex;
  flex-direction: column;
}

.sidebar-right {
  pointer-events: auto;
  flex: 1;
  max-width: 35%;
  min-width: 300px;
  display: flex;
  flex-direction: column;
}

/* Responsiveness */
@media (max-width: 1024px) {
  .campeonato-page {
    padding: 6rem 2rem 2rem 2rem;
    overflow-y: auto;
  }

  .campeonato-ui-layout {
    flex-direction: column;
    height: auto;
    gap: 2rem;
  }

  .sidebar-left, .sidebar-right {
    max-width: 100%;
    min-width: 100%;
    height: auto;
    min-height: 500px;
  }
}

@media (max-width: 768px) {
  .campeonato-page {
    padding: 5rem 1rem 1rem 1rem;
  }
  
  .sidebar-left, .sidebar-right {
    min-height: 400px;
  }
}
</style>
