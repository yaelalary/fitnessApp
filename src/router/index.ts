import { createRouter, createWebHashHistory } from 'vue-router'
import './tabs'
import { focusedEntryId } from './sessionLinks'

export const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior: (to) => (focusedEntryId(to.query) ? false : { top: 0 }),
  routes: [
    { path: '/', name: 'home', component: () => import('@/views/HomeView.vue'), meta: { tab: 'home', requiresProfile: true } },
    {
      path: '/exercices',
      name: 'exercises',
      component: () => import('@/views/ExercisesView.vue'),
      meta: { tab: 'exercises', requiresProfile: true },
    },
    {
      path: '/exercices/nouveau',
      name: 'exercise-new',
      component: () => import('@/views/ExerciseEditView.vue'),
      meta: { tab: 'exercises', requiresProfile: true },
    },
    {
      path: '/exercices/:id',
      name: 'exercise-edit',
      component: () => import('@/views/ExerciseEditView.vue'),
      props: true,
      meta: { tab: 'exercises', requiresProfile: true },
    },
    {
      path: '/parcours',
      name: 'routines',
      component: () => import('@/views/RoutinesView.vue'),
      meta: { tab: 'routines', requiresProfile: true },
    },
    {
      path: '/parcours/nouveau',
      name: 'routine-new',
      component: () => import('@/views/RoutineEditView.vue'),
      props: (route) => ({ sourceId: typeof route.query.depuis === 'string' ? route.query.depuis : undefined }),
      meta: { tab: 'routines', requiresProfile: true },
    },
    {
      path: '/parcours/:id',
      name: 'routine-edit',
      component: () => import('@/views/RoutineEditView.vue'),
      props: true,
      meta: { tab: 'routines', requiresProfile: true },
    },
    {
      path: '/seances',
      name: 'sessions',
      component: () => import('@/views/SessionsView.vue'),
      meta: { tab: 'sessions', requiresProfile: true },
    },
    {
      path: '/seances/:id',
      name: 'session',
      component: () => import('@/views/SessionEditView.vue'),
      props: true,
      meta: { tab: 'sessions', requiresProfile: true },
    },
    {
      path: '/seances/:id/bilan',
      name: 'session-recap',
      component: () => import('@/views/SessionRecapView.vue'),
      props: true,
      meta: { tab: 'sessions', requiresProfile: true },
    },
    {
      path: '/visite/seance',
      name: 'tour-session',
      component: () => import('@/views/TourSessionView.vue'),
      meta: { tab: 'home', requiresProfile: true },
    },
    { path: '/stats', name: 'stats', component: () => import('@/views/StatsView.vue'), meta: { tab: 'stats', requiresProfile: true } },
    { path: '/outils', redirect: { name: 'settings' } },
    { path: '/reglages', name: 'settings', component: () => import('@/views/SettingsView.vue'), meta: { standalone: true } },
    { path: '/admin', name: 'admin', component: () => import('@/views/AdminView.vue'), meta: { standalone: true } },
    { path: '/:pathMatch(.*)*', redirect: { name: 'home' } },
  ],
})
