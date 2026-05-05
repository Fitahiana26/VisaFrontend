<template>
  <div>
    <h2>Résultats de la recherche par ID</h2>

    <div v-if="demandes.length > 0">
      <div
        v-for="demande in demandes"
        :key="demande.id"
        :class="['demande-item', { highlighted: isMatchedId(demande) }]"
      >
        <p><strong>ID:</strong> {{ demande.id }}</p>
        <p><strong>Numéro Passport:</strong> {{ getNumeroPassport(demande) }}</p>
        <p><strong>Demandeur:</strong> {{ getDemandeur(demande) }}</p>
        <p><strong>Date:</strong> {{ formatDate(demande.dateDemande) }}</p>
      </div>
    </div>

    <div v-else-if="loading">
      <p>Chargement...</p>
    </div>

    <div v-else>
      <p>Demande non trouvée</p>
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
      demandes: [],
      loading: true
    }
  },
  methods: {
    getNumeroPassport(demande) {
      return demande.numeroPassport || demande.numero_passport || demande.passport || 'Non spécifié'
    },
    getDemandeur(demande) {
      const nom = demande.demandeur?.nom || demande.nom || ''
      const prenom = demande.demandeur?.prenom || demande.prenom || ''
      const fullName = [nom, prenom].filter(Boolean).join(' ')
      return fullName || 'Non spécifié'
    },
    formatDate(dateString) {
      if (!dateString) return 'Non spécifiée'
      const date = new Date(dateString)
      return date.toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    },
    isMatchedId(demande) {
      return String(demande.id) === String(this.id)
    }
  },
  async mounted() {
    try {
      const response = await axios.get(`http://localhost:8000/api/demandes/${this.id}`)
      this.demandes = response.data ? [response.data] : []
    } catch (error) {
      console.error('Erreur lors du chargement de la demande:', error)
    } finally {
      this.loading = false
    }
  }
}
</script>

<style scoped>
.demande-item {
  margin-bottom: 10px;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 5px;
}

.highlighted {
  border-color: #2563eb;
  background: #eff6ff;
}
</style>