<template>
  <div class="test-demande-container">
    <div class="search-card">
      <h2 class="card-title">🔍 Recherche de demande</h2>

      <!-- Zone de recherche -->
      <div class="search-section">
        <div class="input-group">
          <input
            v-model="search"
            type="text"
            class="search-input"
            placeholder="ID numérique ou numéro de passeport"
            @keyup.enter="searchDemande"
          />
          <button @click="searchDemande" class="btn-search" :disabled="!search.trim()">
            <span class="btn-icon">🔎</span>
            Rechercher
          </button>
        </div>
        <p class="input-hint">
          💡 Entrez un numéro d’ID (ex: 123) ou un passeport (ex: AB123456)
        </p>
      </div>

      <!-- État chargement -->
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Recherche en cours...</p>
      </div>

      <!-- Résultats - Liste des demandes -->
      <div v-else-if="results.length > 0" class="results-section">
        <h3>{{ isIdSearch ? 'Résultat de la recherche par ID' : 'Demandes trouvées' }}</h3>
        <div class="demande-list">
          <div
            v-for="demande in results"
            :key="demande.id"
            :class="['demande-card', { highlighted: isIdSearch && isMatchedId(demande) }]"
          >
            <div class="info-grid">
              <div class="info-item">
                <span class="info-label">ID</span>
                <span class="info-value">{{ demande.id }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Numéro Passport</span>
                <span class="info-value">{{ getNumeroPassport(demande) }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Demandeur</span>
                <span class="info-value">{{ getDemandeur(demande) }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Date</span>
                <span class="info-value">{{ formatDate(demande.dateDemande) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- QR Code -->
      <div v-if="qrUrl" class="qrcode-section">
        <h3>📱 QR Code officiel</h3>
        <div class="qrcode-wrapper">
          <img :src="qrUrl" alt="QR Code de la demande" class="qrcode-img" />
          <p class="qrcode-hint">Scannez ce code pour un accès rapide</p>
          <button @click="viewDetails" class="btn-view-details">
            <span class="btn-icon">👁️</span>
            Voir les détails
          </button>
        </div>
      </div>

      <!-- Message aucun résultat -->
      <div v-if="!loading && searched && !results.length" class="no-result">
        <span class="no-result-icon">😕</span>
        <p>Aucune demande trouvée</p>
        <p class="no-result-hint">Vérifiez l'ID ou le passeport saisi</p>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";

export default {
  name: "TestDemande",
  data() {
    return {
      search: "",
      qrUrl: "",
      loading: false,
      searched: false,
      searchType: null,
      results: []
    };
  },
  computed: {
    isIdSearch() {
      return this.searchType === 'id';
    }
  },
  methods: {
    formatDate(dateString) {
      if (!dateString) return "Non spécifiée";
      const date = new Date(dateString);
      return date.toLocaleDateString("fr-FR", {
        year: "numeric",
        month: "long",
        day: "numeric"
      });
    },
    getNumeroPassport(demande) {
      return demande.numeroPassport || demande.numero_passport || demande.passport || 'Non spécifié';
    },
    getDemandeur(demande) {
      const nom = demande.demandeur?.nom || demande.nom || '';
      const prenom = demande.demandeur?.prenom || demande.prenom || '';
      const fullName = [nom, prenom].filter(Boolean).join(' ');
      return fullName || 'Non spécifié';
    },
    isMatchedId(demande) {
      return String(demande.id) === String(this.search);
    },
    async searchDemande() {
      if (!this.search.trim()) {
        alert("Veuillez saisir un ID ou un numéro de passeport");
        return;
      }

      this.loading = true;
      this.searched = true;
      this.qrUrl = "";
      this.searchType = null;
      this.results = [];

      try {
        if (isNaN(this.search)) {
          const response = await axios.get(`http://localhost:8000/api/demandes/passport/${this.search}`);
          this.results = response.data || [];
          this.searchType = 'passport';
          if (this.results.length) {
            this.qrUrl = `http://localhost:8000/api/demandes/qrcode/passport/${this.search}`;
          }
        } else {
          const response = await axios.get(`http://localhost:8000/api/demandes/${this.search}`);
          this.results = response.data ? [response.data] : [];
          this.searchType = 'id';
          if (this.results.length) {
            this.qrUrl = `http://localhost:8000/api/demandes/qrcode/${this.search}`;
          }
        }
      } catch (e) {
        console.error("Erreur API :", e);
        this.qrUrl = "";
        this.searchType = null;
        this.results = [];
      } finally {
        this.loading = false;
      }
    },
    viewDetails() {
      if (this.searchType === 'id') {
        this.$router.push(`/demande/id/${this.search}`);
      } else if (this.searchType === 'passport') {
        this.$router.push(`/demande/passport/${this.search}`);
      }
    }
  }
};
</script>

<style scoped>
/* ===== VARIABLES ===== */
.test-demande-container {
  --primary-color: #3b82f6;
  --primary-hover: #2563eb;
  --success-color: #10b981;
  --danger-color: #ef4444;
  --text-primary: #1f2937;
  --text-secondary: #4b5563;
  --bg-light: #f9fafb;
  --border-color: #e5e7eb;
  --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  --radius-lg: 1rem;
  --radius-md: 0.75rem;
  --transition: all 0.2s ease;
}

/* ===== CONTENEUR ===== */
.test-demande-container {
  max-width: 900px;
  margin: 2rem auto;
  padding: 0 1.5rem;
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif;
  color: var(--text-primary);
}

/* ===== CARTE PRINCIPALE ===== */
.search-card {
  background: white;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  overflow: hidden;
  animation: fadeInUp 0.4s cubic-bezier(0.2, 0.9, 0.4, 1.1);
}

.card-title {
  margin: 0;
  padding: 1.5rem 2rem;
  background: linear-gradient(135deg, var(--bg-light) 0%, #ffffff 100%);
  border-bottom: 2px solid var(--primary-color);
  font-size: 1.5rem;
  font-weight: 600;
  letter-spacing: -0.01em;
}

/* ===== SECTION RECHERCHE ===== */
.search-section {
  padding: 2rem 2rem 1rem;
}

.input-group {
  display: flex;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
}

.search-input {
  flex: 1;
  padding: 0.75rem 1rem;
  font-size: 1rem;
  border: 1px solid var(--border-color);
  border-radius: 0.75rem;
  transition: var(--transition);
  background: white;
}

.search-input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.btn-search {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0 1.5rem;
  background: var(--primary-color);
  color: white;
  border: none;
  border-radius: 0.75rem;
  font-weight: 600;
  font-size: 0.95rem;
  cursor: pointer;
  transition: var(--transition);
}

.btn-search:hover:not(:disabled) {
  background: var(--primary-hover);
  transform: translateY(-1px);
}

.btn-search:active:not(:disabled) {
  transform: translateY(0);
}

.btn-search:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.demande-list {
  padding: 1rem 2rem 2rem;
}

.demande-card {
  margin-bottom: 1rem;
  padding: 1rem;
  border: 1px solid #d1d5db;
  border-radius: 0.85rem;
  background: #ffffff;
}

.demande-card.highlighted {
  border-color: #2563eb;
  background: #eff6ff;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.info-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #4b5563;
}

.info-value {
  font-size: 1rem;
  color: #111827;
}

/* ===== SPINNER & CHARGEMENT ===== */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 2rem;
  gap: 1rem;
  color: var(--text-secondary);
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid var(--border-color);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* ===== RÉSULTATS - LISTE ===== */
.results-section {
  padding: 0 2rem 1.5rem;
}

.results-header {
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid var(--border-color);
}

.results-header h3 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
}

.result-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-height: 400px;
  overflow-y: auto;
  padding-right: 0.5rem;
}

.result-list::-webkit-scrollbar {
  width: 6px;
}

.result-list::-webkit-scrollbar-track {
  background: var(--bg-light);
  border-radius: 10px;
}

.result-list::-webkit-scrollbar-thumb {
  background: var(--border-color);
  border-radius: 10px;
}

.result-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: var(--bg-light);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
  transition: var(--transition);
}

.result-item:hover {
  background: white;
  border-color: var(--primary-color);
  transform: translateX(4px);
  box-shadow: var(--shadow-sm);
}

.result-badge {
  font-size: 1.5rem;
}

.result-info {
  flex: 1;
  font-size: 0.95rem;
  line-height: 1.5;
  color: var(--text-primary);
}

.result-info strong {
  color: var(--primary-color);
  font-weight: 600;
}

/* ===== DÉTAIL UNIQUE ===== */
.detail-card-inner {
  background: var(--bg-light);
  border-radius: var(--radius-md);
  padding: 1.5rem;
  border: 1px solid var(--border-color);
}

.detail-card-inner h3 {
  margin-top: 0;
  margin-bottom: 1rem;
  font-size: 1.2rem;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.info-label {
  font-size: 0.7rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--primary-color);
}

.info-value {
  font-size: 1rem;
  font-weight: 500;
}

/* ===== QR CODE ===== */
.qrcode-section {
  padding: 1rem 2rem 2rem;
  text-align: center;
  border-top: 1px solid var(--border-color);
  background: linear-gradient(to top, var(--bg-light), white);
}

.qrcode-section h3 {
  margin: 0 0 1rem;
  font-size: 1.2rem;
  font-weight: 600;
}

.qrcode-wrapper {
  display: inline-block;
  background: white;
  padding: 1rem;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
}

.qrcode-img {
  width: 180px;
  height: 180px;
  object-fit: contain;
  display: block;
  margin: 0 auto;
}

.qrcode-hint {
  margin-top: 0.75rem;
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.btn-view-details {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1rem;
  padding: 0.75rem 1.5rem;
  background: var(--success-color);
  color: white;
  border: none;
  border-radius: 0.75rem;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: var(--transition);
}

.btn-view-details:hover {
  background: #059669;
  transform: translateY(-1px);
}

/* ===== AUCUN RÉSULTAT ===== */
.no-result {
  text-align: center;
  padding: 3rem 2rem;
  background: #fef2f2;
  margin: 0 2rem 2rem;
  border-radius: var(--radius-md);
  color: #b91c1c;
}

.no-result-icon {
  font-size: 3rem;
  display: block;
  margin-bottom: 0.5rem;
}

.no-result p {
  margin: 0.25rem 0;
}

.no-result-hint {
  font-size: 0.85rem;
  opacity: 0.8;
}

/* ===== RESPONSIVE ===== */
@media (max-width: 640px) {
  .test-demande-container {
    margin: 1rem auto;
    padding: 0 1rem;
  }

  .card-title {
    font-size: 1.25rem;
    padding: 1rem 1.5rem;
  }

  .search-section {
    padding: 1.5rem 1.5rem 1rem;
  }

  .input-group {
    flex-direction: column;
  }

  .btn-search {
    justify-content: center;
    padding: 0.75rem;
  }

  .results-section {
    padding: 0 1.5rem 1rem;
  }

  .qrcode-section {
    padding: 1rem 1.5rem 1.5rem;
  }

  .qrcode-img {
    width: 140px;
    height: 140px;
  }

  .no-result {
    margin: 0 1.5rem 1.5rem;
    padding: 2rem 1rem;
  }
}

/* Animations */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Transition douce pour les résultats */
.results-section, .qrcode-section, .no-result {
  animation: fadeInUp 0.3s ease;
}
</style>