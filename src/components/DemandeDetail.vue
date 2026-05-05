<template>
  <div>
    <h2>Détails de la Demande</h2>

    <div v-if="demande" class="demande-info">
      <p><strong>📄 Demande n°</strong> {{ demande.demande.id || 'N/A' }}</p>
      <p><strong>📅 Date demande :</strong> {{ demande.demande.dateDemande || 'Non renseignée' }}</p>
      <p><strong>✈️ Type visa :</strong> {{ demande.typeVisa?.libelle || 'Non spécifié' }}</p>
      <p><strong>👤 Demandeur :</strong> {{ demande.demandeur?.prenom || '—' }} {{ demande.demandeur?.nom || '—' }}</p>
      <p><strong>🛂 Passeport :</strong> {{ demande.passeport?.numeroPasseport || '—' }}</p>
      <p><strong>🏷️ Statut :</strong> 
        <span :class="'statut-' + getStatutClass()">
          {{ getStatutLibelle() }}
        </span>
      </p>
    </div>

    <div v-else-if="loading">
      <p>⏳ Chargement...</p>
    </div>

    <div v-else>
      <p>❌ Demande non trouvée</p>
    </div>

    <router-link to="/">Retour</router-link>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'DemandeDetail',
  props: ['id'],
  data() {
    return {
      demande: null,
      loading: true
    }
  },
  async mounted() {
    try {
      // Utiliser le bon endpoint qui retourne les détails complets (avec statut)
      const response = await axios.get(`http://localhost:8000/api/demandes/demande/${this.id}`)
      this.demande = response.data
      console.log('Données reçues:', this.demande)
    } catch (error) {
      console.error('Erreur lors du chargement de la demande:', error)
      this.demande = null
    } finally {
      this.loading = false
    }
  },
  methods: {
    getStatutLibelle() {
      // Récupérer le statut depuis l'objet retourné par getDemandeDetails
      // Qui devrait avoir une structure comme { demande: {...}, statut: {...}, historique: [...] }
      
      if (this.demande.statut) {
        return this.demande.statut.libelle || this.demande.statut
      }
      
      // Si la réponse est directement l'objet avec un champ statut
      if (this.demande.statutLibelle) {
        return this.demande.statutLibelle
      }
      
      return 'En cours de traitement'
    },
    
    getStatutClass() {
      const statut = this.getStatutLibelle().toLowerCase()
      if (statut.includes('approuvé') || statut.includes('accepté') || statut.includes('valide')) return 'success'
      if (statut.includes('refusé') || statut.includes('rejeté')) return 'error'
      if (statut.includes('en cours') || statut.includes('attente')) return 'warning'
      if (statut.includes('traité')) return 'info'
      return 'info'
    }
  }
}
</script>

<style scoped>
.demande-info {
  background: #f5f5f5;
  padding: 20px;
  border-radius: 8px;
  margin: 20px 0;
}

.demande-info p {
  margin: 10px 0;
  font-size: 16px;
}

.statut-success {
  color: green;
  font-weight: bold;
}

.statut-error {
  color: red;
  font-weight: bold;
}

.statut-warning {
  color: orange;
  font-weight: bold;
}

.statut-info {
  color: blue;
  font-weight: bold;
}
</style>