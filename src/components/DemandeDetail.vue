<template>
  <div>
    <h2>Détails de la Demande</h2>

    <div v-if="demande">
      <p><strong>ID:</strong> {{ demande.id }}</p>
      <p><strong>Date de Demande:</strong> {{ demande.dateDemande }}</p>
      <!-- Ajoutez d'autres champs selon votre modèle Demande -->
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
      demande: null,
      loading: true
    }
  },
  async mounted() {
    try {
      const response = await axios.get(`http://localhost:8000/api/demandes/${this.id}`)
      this.demande = response.data
    } catch (error) {
      console.error('Erreur lors du chargement de la demande:', error)
    } finally {
      this.loading = false
    }
  }
}
</script>