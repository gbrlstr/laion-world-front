import IconMap from '@/components/icons/Map.vue'
import IconTrophy from '@/components/icons/Trophy.vue'
import IconFlame from '@/components/icons/Flame.vue'
import IconCheckmark from '@/components/icons/Checkmark.vue'
import IconSettings from '@/components/icons/Settings.vue'
import IconSpeedIcon from '@/components/icons/SpeedIcon.vue'
import IconFlag from '@/components/icons/Flag.vue'

export const navLinks = [
  { label: 'Explore', name: 'explore', icon: IconMap },
  { label: 'Jogadores', name: 'players', icon: IconTrophy },
  { label: 'Tabela', name: 'campeonato', icon: IconFlag },
  // { label: 'Curiosidades', name: 'trivia', icon: IconFlame },
  { label: 'Settings', name: 'settings', icon: IconSettings },
  //   { label: 'Achievements', name: 'achievements', icon: IconTrophy },
  //   { label: 'Vote', name: 'vote', icon: IconCheckmark },
  //   { label: 'Meet Speed', name: 'help', icon: IconSpeedIcon },
]
