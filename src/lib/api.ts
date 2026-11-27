import type { Db, Directeur, Driver, Region, Role, Session, Vehicle } from '../data/types'

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000/api'
const TOKEN_KEY = 'steg_jwt'

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string | null): void {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken()
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
    ...init,
  })

  if (res.status === 204) return undefined as T

  const body = await res.json().catch(() => ({}))
  if (!res.ok) {
    if (res.status === 401 && path !== '/auth/login') {
      setToken(null)
    }
    const message =
      body?.message ||
      (body?.errors && Object.values(body.errors).flat().join(' ')) ||
      `Erreur API (${res.status})`
    throw new Error(message)
  }
  return body as T
}

type ApiUtilisateur = {
  id_user: number
  nom: string
  prenom: string
  email: string
  num: string
  cin: string
  adresse: string | null
}

type ApiDr = {
  id_dr: number
  role: string
  nom_region: string | null
  utilisateur: ApiUtilisateur
}

type ApiRegion = {
  id_r: number
  nom: string
  adresse: string | null
  id_dr: number | null
  directeur_regional?: ApiDr | null
}

type ApiChauffeur = {
  id_ch: number
  nom: string
  prenom: string
  email: string
  num: string
  cin: string
  adresse: string | null
  id_dr: number
  directeur_regional?: ApiDr | null
}

type ApiVehicule = {
  id_v: number
  matricule: string
  marque: string
  etat: Vehicle['etat']
  taux_carburant: number
  id_dr: number
  directeur_regional?: ApiDr | null
}

type AuthUser = {
  id: string
  role: Role
  name: string
  email: string
  region?: string | null
}

type AuthResponse = {
  access_token: string
  token_type: string
  expires_in: number
  user: AuthUser
}

const mapRegion = (r: ApiRegion): Region => ({
  id: String(r.id_r),
  nom: r.nom,
  adresse: r.adresse ?? '',
  directeurId: r.id_dr != null ? String(r.id_dr) : '',
})

const mapDr = (d: ApiDr): Directeur => ({
  id: String(d.id_dr),
  nom: d.utilisateur.nom,
  prenom: d.utilisateur.prenom,
  email: d.utilisateur.email,
  tel: d.utilisateur.num,
  cin: d.utilisateur.cin,
  adresse: d.utilisateur.adresse ?? '',
  region: d.nom_region ?? '',
})

const mapDriver = (c: ApiChauffeur): Driver => ({
  id: String(c.id_ch),
  nom: c.nom,
  prenom: c.prenom,
  email: c.email,
  tel: c.num,
  cin: c.cin,
  adresse: c.adresse ?? '',
  directeurId: String(c.id_dr),
  region: c.directeur_regional?.nom_region ?? '',
})

const mapVehicle = (v: ApiVehicule): Vehicle => ({
  id: String(v.id_v),
  matricule: v.matricule,
  marque: v.marque,
  etat: v.etat,
  tauxCarburant: Number(v.taux_carburant ?? 0),
  directeurId: String(v.id_dr),
  region: v.directeur_regional?.nom_region ?? '',
})

function toSession(user: AuthUser, token: string): Session {
  return {
    id: user.id,
    role: user.role,
    name: user.name,
    email: user.email,
    region: user.region,
    token,
  }
}

export async function loginRequest(email: string, password: string): Promise<Session> {
  const data = await request<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  setToken(data.access_token)
  return toSession(data.user, data.access_token)
}

export async function fetchMe(): Promise<Session | null> {
  const token = getToken()
  if (!token) return null
  try {
    const data = await request<{ user: AuthUser }>('/auth/me')
    return toSession(data.user, token)
  } catch {
    setToken(null)
    return null
  }
}

export async function logoutRequest(): Promise<void> {
  try {
    if (getToken()) await request('/auth/logout', { method: 'POST' })
  } finally {
    setToken(null)
  }
}

export async function fetchDb(): Promise<Db> {
  const [regions, drs, drivers, vehicles] = await Promise.all([
    request<ApiRegion[]>('/regions'),
    request<ApiDr[]>('/directeurs-regionaux'),
    request<ApiChauffeur[]>('/chauffeurs'),
    request<ApiVehicule[]>('/vehicules'),
  ])

  return {
    regions: regions.map(mapRegion),
    drs: drs.map(mapDr),
    drivers: drivers.map(mapDriver),
    vehicles: vehicles.map(mapVehicle),
  }
}

export async function saveRegion(item: Region): Promise<void> {
  const payload = {
    nom: item.nom,
    adresse: item.adresse || null,
    id_dr: item.directeurId ? Number(item.directeurId) : null,
  }
  if (item.id) {
    await request(`/regions/${item.id}`, { method: 'PUT', body: JSON.stringify(payload) })
  } else {
    await request('/regions', { method: 'POST', body: JSON.stringify(payload) })
  }
}

export async function deleteRegion(id: string): Promise<void> {
  await request(`/regions/${id}`, { method: 'DELETE' })
}

export async function saveDirecteur(item: Directeur): Promise<void> {
  const payload = {
    nom: item.nom,
    prenom: item.prenom,
    email: item.email,
    num: item.tel,
    cin: item.cin,
    adresse: item.adresse || null,
    nom_region: item.region,
  }

  if (item.id) {
    await request(`/directeurs-regionaux/${item.id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
  } else {
    await request('/directeurs-regionaux', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  }
}

export async function deleteDirecteur(id: string): Promise<void> {
  await request(`/directeurs-regionaux/${id}`, { method: 'DELETE' })
}

export async function saveDriver(item: Driver): Promise<void> {
  const payload = {
    nom: item.nom,
    prenom: item.prenom,
    email: item.email,
    num: item.tel,
    cin: item.cin,
    adresse: item.adresse || null,
    id_dr: Number(item.directeurId),
  }
  if (item.id) {
    await request(`/chauffeurs/${item.id}`, { method: 'PUT', body: JSON.stringify(payload) })
  } else {
    await request('/chauffeurs', { method: 'POST', body: JSON.stringify(payload) })
  }
}

export async function deleteDriver(id: string): Promise<void> {
  await request(`/chauffeurs/${id}`, { method: 'DELETE' })
}

export async function saveVehicle(item: Vehicle): Promise<void> {
  const payload = {
    matricule: item.matricule,
    marque: item.marque,
    etat: item.etat,
    taux_carburant: item.tauxCarburant,
    id_dr: Number(item.directeurId),
  }
  if (item.id) {
    await request(`/vehicules/${item.id}`, { method: 'PUT', body: JSON.stringify(payload) })
  } else {
    await request('/vehicules', { method: 'POST', body: JSON.stringify(payload) })
  }
}

export async function deleteVehicle(id: string): Promise<void> {
  await request(`/vehicules/${id}`, { method: 'DELETE' })
}
