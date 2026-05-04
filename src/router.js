import { createRouter, createWebHistory } from 'vue-router'
import TestDemande from './components/TestDemande.vue'
import DemandeDetail from './components/DemandeDetail.vue'
import DemandeList from './components/DemandeList.vue'

const routes = [
  {
    path: '/',
    name: 'Test',
    component: TestDemande
  },
  {
    path: '/demande/id/:id',
    name: 'DemandeDetail',
    component: DemandeDetail,
    props: true
  },
  {
    path: '/demande/passport/:numero',
    name: 'DemandeList',
    component: DemandeList,
    props: true
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router