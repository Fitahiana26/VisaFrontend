<template>
  <div>
    <h2>Liste des Demandes pour le Passeport: {{ numero }}</h2>

    <div v-if="demandes.length > 0">
      <table class="demandes-table">
        <thead>
          <tr>
            <th>📄 Demande n°</th>
            <th>📅 Date demande</th>
            <th>✈️ Type visa</th>
            <th>👤 Demandeur</th>
            <th>🛂 Passeport</th>
            <th>🏷️ Statut</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="demande in demandes" :key="demande.id">
            <td>{{ demande.id || 'N/A' }}</td>
            <td>{{ demande.dateDemande || 'Non renseignée' }}</td>
            <td>{{ getTypeVisa(demande) }}</td>
            <td>{{ getDemandeurNom(demande) }}</td>
            <td>{{ getNumeroPasseport(demande) }}</td>
            <td>
              <span :class="'statut-' + getStatutClass(demande)">
                {{ getStatutLibelle(demande) }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-else-if="loading">
      <p>⏳ Chargement...</p>
    </div>

    <div v-else>
      <p>❌ Aucune demande trouvée pour ce numéro de passeport</p>
    </div>

    <router-link to="/">← Retour</router-link>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'DemandeList',
  props: ['numero'],
  data() {
    return {
      demandes: [],
      loading: true
    }
  },
  async mounted() {
    try {
      const response = await axios.get(`http://localhost:8000/api/demandes/passport-simple/${this.numero}`)
      this.demandes = response.data
      console.log('Demandes reçues:', this.demandes)
    } catch (error) {
      console.error('Erreur lors du chargement des demandes:', error)
      this.demandes = []
    } finally {
      this.loading = false
    }
  },
  methods: {
    getTypeVisa(demande) {
      if (demande.typeVisa) {
        return demande.typeVisa.libelle || demande.typeVisa
      }
      return demande.typeVisaLibelle || 'Non spécifié'
    },
    
    getDemandeurNom(demande) {
      if (demande.demandeur) {
        return `${demande.demandeur.prenom || '—'} ${demande.demandeur.nom || '—'}`
      }
      return `${demande.demandeurPrenom || '—'} ${demande.demandeurNom || '—'}`
    },
    
    getNumeroPasseport(demande) {
      if (demande.passeport) {
        return demande.passeport.numeroPasseport || '—'
      }
      return demande.numeroPasseport || '—'
    },
    
    getStatutLibelle(demande) {
      if (demande.statut) {
        return demande.statut.libelle || demande.statut
      }
      return demande.statutLibelle || 'En cours'
    },
    
    getStatutClass(demande) {
      const statut = this.getStatutLibelle(demande).toLowerCase()
      if (statut.includes('approuvé') || statut.includes('accepté')) return 'success'
      if (statut.includes('refusé') || statut.includes('rejeté')) return 'error'
      if (statut.includes('en cours')) return 'warning'
      return 'info'
    }
  }
}
</script>

<style scoped>
.demandes-table {
  width: 100%;
  border-collapse: collapse;
  margin: 20px 0;
}

.demandes-table th,
.demandes-table td {
  border: 1px solid #ddd;
  padding: 12px;
  text-align: left;
}

.demandes-table th {
  background-color: #f2f2f2;
  font-weight: bold;
}

.demandes-table tr:hover {
  background-color: #f5f5f5;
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