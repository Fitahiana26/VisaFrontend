<template>
  <div>
    <h2>Test Demande</h2>

    <input v-model="search" placeholder="ID ou Passeport" />
    <button @click="searchDemande">Rechercher</button>

    <div v-if="isList">
      <h3>Liste des demandes</h3>
      <div v-for="d in result" :key="d.id">
        👉 ID: {{ d.id }} | Date: {{ d.dateDemande }}
      </div>
    </div>

    <div v-else-if="result">
      <h3>Détail demande</h3>
      👉 ID: {{ result.id }} <br />
      👉 Date: {{ result.dateDemande }}
    </div>

    <div v-if="qrUrl">
      <h3>QR Code</h3>
      <img :src="qrUrl" />
    </div>

  </div>
</template>

<script>
import axios from "axios";

export default {
  data() {
    return {
      search: "",
      result: null,
      isList: false,
      qrUrl: ""
    };
  },
  methods: {
    async searchDemande() {
      try {
        if (isNaN(this.search)) {
          // 🔥 PASSEPORT
          const res = await axios.get(
            `http://localhost:8080/api/demandes/passport/${this.search}`
          );
          this.result = res.data;
          this.isList = true;

          this.qrUrl = `http://localhost:8080/api/demandes/qrcode/passport/${this.search}`;
        } else {
          // 🔥 ID
          const res = await axios.get(
            `http://localhost:8080/api/demandes/demande/${this.search}`
          );
          this.result = res.data;
          this.isList = false;

          this.qrUrl = `http://localhost:8080/api/demandes/qrcode/${this.search}`;
        }
      } catch (e) {
        alert("Aucune donnée trouvée ❌");
        this.result = null;
        this.qrUrl = "";
      }
    }
  }
};
</script>