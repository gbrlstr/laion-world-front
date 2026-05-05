<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';

const nextMatch = ref(null);
const lastMatches = ref([]);
const agendaMatches = ref([]);
const loading = ref(true);

onMounted(async () => {
    try {
        const [agendaRes, lastRes] = await Promise.all([
            axios.get('/matches/agenda'),
            axios.get('/matches/last?limit=2')
        ]);
        
        const fullAgenda = agendaRes.data || [];
        const scheduledMatches = fullAgenda.filter(m => m.status === 'scheduled');
        
        if (scheduledMatches.length > 0) {
            nextMatch.value = scheduledMatches[0];
            agendaMatches.value = scheduledMatches.slice(1, 5); // Show next 4 games in agenda
        }
        
        lastMatches.value = lastRes.data;
    } catch (error) {
        console.error("Failed to load matches", error);
    } finally {
        loading.value = false;
    }
});

function formatDate(isoString) {
    if (!isoString) return '';
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit', month: '2-digit',
        hour: '2-digit', minute: '2-digit'
    }).format(date);
}
</script>

<template>
    <div class="matches-list-container">

        <div v-if="loading" class="loading-state">
            <svg class="spinner text-yellow-400" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" stroke-opacity="0.25" />
                <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
            </svg>
        </div>

        <div v-else class="matches-wrapper">
            <!-- Next Match -->
            <div class="match-section" v-if="nextMatch">
                <h3 class="section-title">PRÓXIMO JOGO</h3>
                <div class="match-card next-match">
                    <div class="match-info">
                        <span class="competition">{{ nextMatch.competition }}</span>
                        <span class="date">{{ formatDate(nextMatch.data_realizacao || nextMatch.dateTime ||
                            nextMatch.date) }}</span>
                    </div>

                    <div class="teams-container">
                        <div class="team">
                            <img :src="nextMatch.escudoMandante || nextMatch.homeTeam?.logo" alt="Home"
                                class="match-logo" />
                            <span class="match-team-name">{{ nextMatch.mandante || nextMatch.homeTeam?.name }}</span>
                        </div>

                        <div class="vs">X</div>

                        <div class="team">
                            <img :src="nextMatch.escudoVisitante || nextMatch.awayTeam?.logo" alt="Away"
                                class="match-logo" />
                            <span class="match-team-name">{{ nextMatch.visitante || nextMatch.awayTeam?.name }}</span>
                        </div>
                    </div>

                    <div class="venue" v-if="nextMatch.venue">
                        📍 {{ nextMatch.venue }}
                    </div>
                </div>
            </div>

            <!-- Last Matches -->
            <div class="match-section" v-if="lastMatches.length > 0">
                <h3 class="section-title">ÚLTIMOS JOGOS</h3>
                <div class="last-matches-list">
                    <div v-for="match in lastMatches" :key="match.id" class="match-card past-match">
                        <div class="match-info">
                            <span class="date">{{ formatDate(match.data_realizacao || match.dateTime || match.date)
                                }}</span>
                        </div>

                        <div class="teams-container past">
                            <div class="team"
                                :class="{ 'winner': (match.placarMandante ?? match.score?.home) > (match.placarVisitante ?? match.score?.away) }">
                                <img :src="match.escudoMandante || match.homeTeam?.logo" alt="Home" class="match-logo-small" />
                                <span class="match-team-name">{{ match.mandante || match.homeTeam?.name }}</span>
                                <span class="score-number">{{ match.placarMandante ?? match.score?.home ?? '-' }}</span>
                            </div>

                            <div class="vs past-vs">x</div>

                            <div class="team"
                                :class="{ 'winner': (match.placarVisitante ?? match.score?.away) > (match.placarMandante ?? match.score?.home) }">
                                <span class="score-number">{{ match.placarVisitante ?? match.score?.away ?? '-'
                                    }}</span>
                                <span class="match-team-name">{{ match.visitante || match.awayTeam?.name }}</span>
                                <img :src="match.escudoVisitante || match.awayTeam?.logo" alt="Away" class="match-logo-small" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Agenda (Próximos Jogos) -->
            <div class="match-section" v-if="agendaMatches.length > 0">
                <h3 class="section-title">AGENDA</h3>
                <div class="last-matches-list">
                    <div v-for="match in agendaMatches" :key="match.id" class="match-card past-match">
                        <div class="match-info">
                            <span class="competition">{{ match.competition }}</span>
                            <span class="date">{{ formatDate(match.data_realizacao || match.dateTime || match.date) }}</span>
                        </div>

                        <div class="teams-container past">
                            <div class="team">
                                <img :src="match.escudoMandante || match.homeTeam?.logo" alt="Home" class="match-logo-small" />
                                <span class="match-team-name">{{ match.mandante || match.homeTeam?.name }}</span>
                            </div>

                            <div class="vs past-vs">x</div>

                            <div class="team">
                                <span class="match-team-name">{{ match.visitante || match.awayTeam?.name }}</span>
                                <img :src="match.escudoVisitante || match.awayTeam?.logo" alt="Away" class="match-logo-small" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div v-if="!nextMatch && lastMatches.length === 0" class="no-data">
                Nenhum jogo encontrado.
            </div>
        </div>
    </div>
</template>

<style scoped>
.matches-list-container {
    height: 100%;
    display: flex;
    flex-direction: column;
}

.loading-state {
    display: flex;
    justify-content: center;
    align-items: center;
    flex: 1;
}

.spinner {
    width: 2rem;
    height: 2rem;
    animation: spin 1s linear infinite;
}

@keyframes spin {
    100% {
        transform: rotate(360deg);
    }
}

.matches-wrapper {
    display: flex;
    flex-direction: column;
    gap: 2rem;
}

.section-title {
    color: white;
    font-size: 1.25rem;
    font-weight: 900;
    font-style: italic;
    margin-bottom: 1rem;
    letter-spacing: 1px;
}

.match-card {
    background: rgba(2, 12, 27, 0.6);
    border: 1px solid rgba(255, 255, 255, 0.05);
    padding: 1.5rem;
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.next-match {
    background: linear-gradient(135deg, rgba(2, 12, 27, 0.8) 0%, rgba(224, 0, 0, 0.2) 100%);
    border-color: rgba(224, 0, 0, 0.4);
}

.match-info {
    display: flex;
    justify-content: space-between;
    font-size: 0.75rem;
    font-weight: 700;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.6);
}

.competition {
    color: var(--color-yellow-400, #facc15);
}

.teams-container {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.team {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    flex: 1;
}

.match-logo {
    width: 64px;
    height: 64px;
    object-fit: contain;
}

.match-team-name {
    color: white;
    font-weight: 800;
    font-size: 0.9rem;
    text-align: center;
}

.vs {
    font-size: 2rem;
    font-weight: 900;
    font-style: italic;
    color: rgba(255, 255, 255, 0.2);
    padding: 0 1rem;
}

.venue {
    text-align: center;
    font-size: 0.8rem;
    color: rgba(255, 255, 255, 0.8);
    font-weight: 600;
    margin-top: 0.5rem;
    background: rgba(0, 0, 0, 0.3);
    padding: 0.5rem;
    border-radius: 4px;
}

.last-matches-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.past-match {
    padding: 1rem;
}

.teams-container.past {
    gap: 1rem;
}

.teams-container.past .team {
    flex-direction: row;
    justify-content: space-between;
}

.teams-container.past .team:last-child {
    justify-content: space-between;
}

.match-logo-small {
    width: 32px;
    height: 32px;
    object-fit: contain;
}

.score-number {
    font-size: 1.5rem;
    font-weight: 900;
    color: white;
}

.winner .match-team-name,
.winner .score-number {
    color: var(--color-yellow-400, #facc15);
}

.past-vs {
    font-size: 1rem;
    padding: 0 0.5rem;
}

.no-data {
    color: rgba(255, 255, 255, 0.5);
    text-align: center;
    padding: 2rem;
}

@media (max-width: 768px) {
    .match-logo {
        width: 48px;
        height: 48px;
    }

    .match-team-name {
        font-size: 0.8rem;
    }
}
</style>
