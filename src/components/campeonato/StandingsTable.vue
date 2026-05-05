<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';

const standings = ref([]);
const loading = ref(true);
const error = ref(null);

onMounted(async () => {
    try {
        const { data } = await axios.get('/standings');
        standings.value = data;
    } catch (e) {
        error.value = "Não foi possível carregar a tabela no momento.";
        console.error(e);
    } finally {
        loading.value = false;
    }
});
</script>

<template>
    <div class="standings-table-container">
        <div class="header">
            <h2 class="title">SÉRIE B</h2>
            <p class="subtitle">CLASSIFICAÇÃO ATUAL</p>
        </div>

        <div v-if="loading" class="loading-state">
            <svg class="spinner text-yellow-400" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" stroke-opacity="0.25" />
                <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
            </svg>
            <span>Carregando tabela...</span>
        </div>

        <div v-else-if="error" class="error-state">
            {{ error }}
        </div>

        <div v-else class="table-wrapper">
            <table class="standings-table">
                <thead>
                    <tr>
                        <th class="col-rank">#</th>
                        <th class="col-team">Clube</th>
                        <th class="col-pts">Pts</th>
                        <th class="col-j">J</th>
                        <th class="col-v hidden-mobile">V</th>
                        <th class="col-e hidden-mobile">E</th>
                        <th class="col-d hidden-mobile">D</th>
                        <th class="col-sg hidden-mobile">SG</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="row in standings" :key="row.nome || row.team"
                        :class="{ 'is-fortaleza': (row.nome || row.team || '').includes('Fortaleza') }">
                        <td class="col-rank font-bold">{{ row.posicao ?? row.rank }}</td>
                        <td class="col-team flex items-center gap-2">
                            <img :src="row.escudo || row.logo" :alt="row.nome || row.team" class="team-logo" />
                            <span class="team-name">{{ row.nome || row.team }}</span>
                        </td>
                        <td class="col-pts font-bold">{{ row.pontos ?? row.points }}</td>
                        <td class="col-j">{{ row.jogos ?? row.played }}</td>
                        <td class="col-v hidden-mobile">{{ row.vitorias ?? row.won }}</td>
                        <td class="col-e hidden-mobile">{{ row.empates ?? row.draw }}</td>
                        <td class="col-d hidden-mobile">{{ row.derrotas ?? row.lost }}</td>
                        <td class="col-sg hidden-mobile">{{ row.saldoGols ?? row.goalDifference }}</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>

<style scoped>
.standings-table-container {
    background: rgba(2, 12, 27, 0.6);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 255, 255, 0.05);
    padding: 1.5rem;
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    height: 100%;
}

.header {
    margin-bottom: 1rem;
}

.title {
    color: white;
    font-size: 2rem;
    font-weight: 900;
    font-style: italic;
    line-height: 1;
    letter-spacing: -1px;
}

.subtitle {
    color: var(--color-fortaleza-red, #e00000);
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 2px;
    margin-top: 0.25rem;
}

.loading-state,
.error-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    flex: 1;
    min-height: 300px;
    color: rgba(255, 255, 255, 0.6);
    font-weight: 600;
}

.spinner {
    width: 2rem;
    height: 2rem;
    animation: spin 1s linear infinite;
    margin-bottom: 1rem;
}

@keyframes spin {
    100% {
        transform: rotate(360deg);
    }
}

.table-wrapper {
    overflow-y: auto;
    flex: 1;
    scrollbar-width: thin;
    scrollbar-color: var(--color-yellow-400) rgba(255, 255, 255, 0.05);
}

.table-wrapper::-webkit-scrollbar {
    width: 4px;
}

.table-wrapper::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
}

.table-wrapper::-webkit-scrollbar-thumb {
    background: var(--color-yellow-400, #facc15);
}

.standings-table {
    width: 100%;
    border-collapse: collapse;
    text-align: center;
    color: white;
    font-size: 0.85rem;
}

.standings-table th {
    position: sticky;
    top: 0;
    background: var(--color-marine-800, #0a1122);
    padding: 0.75rem 0.5rem;
    color: rgba(255, 255, 255, 0.5);
    font-weight: 700;
    text-transform: uppercase;
    font-size: 0.7rem;
    z-index: 1;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.standings-table td {
    padding: 0.75rem 0.5rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.standings-table tr {
    transition: background 0.2s ease;
}

.standings-table tr:hover {
    background: rgba(255, 255, 255, 0.05);
}

.standings-table tr.is-fortaleza {
    background: rgba(224, 0, 0, 0.2);
    border-left: 3px solid var(--color-fortaleza-red, #e00000);
}

.standings-table tr.is-fortaleza:hover {
    background: rgba(224, 0, 0, 0.3);
}

.standings-table tr.is-fortaleza .team-name {
    font-weight: 800;
    color: var(--color-yellow-400, #facc15);
}

.col-rank {
    width: 40px;
}

.col-team {
    text-align: left;
}

.team-logo {
    width: 24px;
    height: 24px;
    object-fit: contain;
}

.team-name {
    font-weight: 600;
    white-space: nowrap;
}

.col-pts {
    color: var(--color-yellow-400, #facc15);
    font-size: 1rem;
}

@media (max-width: 768px) {
    .hidden-mobile {
        display: none;
    }

    .standings-table-container {
        padding: 1rem;
    }
}
</style>
