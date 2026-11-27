import { useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import type { Vehicle, VehicleEtat } from '../data/types'
import { Button } from '../components/ui/Button'
import { ConfirmModal, Modal } from '../components/ui/Modal'
import { DataTable } from '../components/ui/DataTable'
import { Field, Input, Select } from '../components/ui/Field'
import { PageHeader } from '../components/ui/PageHeader'
import { Badge } from '../components/ui/Badge'

const ETAT_LABEL: Record<VehicleEtat, string> = {
  AVAILABLE: 'Disponible',
  ON_MISSION: 'En mission',
  UNDER_MAINTENANCE: 'En maintenance',
  UNAVAILABLE: 'Indisponible',
}

const ETAT_TONE: Record<VehicleEtat, 'brand' | 'amber' | 'red' | 'grey'> = {
  AVAILABLE: 'brand',
  ON_MISSION: 'amber',
  UNDER_MAINTENANCE: 'red',
  UNAVAILABLE: 'grey',
}

const empty = (directeurId = ''): Vehicle => ({
  id: '',
  matricule: '',
  marque: '',
  etat: 'AVAILABLE',
  tauxCarburant: 100,
  directeurId,
  region: '',
})

function FuelBar({ value }: { value: number }) {
  const tone =
    value <= 20 ? 'bg-red-600' : value <= 50 ? 'bg-amber-500' : 'bg-brand-600'
  return (
    <div className="min-w-[7rem]">
      <div className="mb-1 flex items-center justify-between text-xs text-slate-600">
        <span>{value}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${tone}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}

export function Vehicules() {
  const { db, save, del, toast, scopedDirecteurId, session } = useApp()
  const [form, setForm] = useState<Vehicle | null>(null)
  const [removeId, setRemoveId] = useState<string | null>(null)

  const rows = useMemo(
    () => db.vehicles.filter((v) => !scopedDirecteurId || v.directeurId === scopedDirecteurId),
    [db.vehicles, scopedDirecteurId],
  )

  const drOptions = useMemo(() => {
    if (session?.role === 'dr') return db.drs.filter((d) => d.id === session.id)
    return db.drs
  }, [db.drs, session])

  const submit = async () => {
    if (!form) return
    if (!form.matricule || !form.marque || !form.directeurId) {
      toast('Veuillez remplir les champs obligatoires.', 'error')
      return
    }
    if (form.tauxCarburant < 0 || form.tauxCarburant > 100) {
      toast('Le taux de carburant doit être entre 0 et 100 %.', 'error')
      return
    }
    try {
      await save('vehicles', { ...form, id: form.id || '' })
      toast(form.id ? 'Véhicule mis à jour.' : 'Véhicule ajouté.')
      setForm(null)
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Erreur lors de l’enregistrement.', 'error')
    }
  }

  return (
    <>
      <PageHeader
        title="Véhicules"
        subtitle="Parc automobile par direction régionale."
        actions={
          <Button onClick={() => setForm(empty(scopedDirecteurId ?? ''))}>
            <Plus className="size-4" /> Nouveau véhicule
          </Button>
        }
      />

      <DataTable
        rows={rows}
        searchKeys={[(v) => v.matricule, (v) => v.marque, (v) => v.region]}
        columns={[
          {
            key: 'matricule',
            header: 'Matricule',
            render: (v) => <span className="font-semibold text-slate-900">{v.matricule}</span>,
          },
          { key: 'marque', header: 'Marque', render: (v) => v.marque },
          {
            key: 'etat',
            header: 'État',
            render: (v) => <Badge tone={ETAT_TONE[v.etat]}>{ETAT_LABEL[v.etat]}</Badge>,
          },
          {
            key: 'carburant',
            header: 'Carburant',
            render: (v) => <FuelBar value={v.tauxCarburant} />,
          },
          { key: 'region', header: 'Région', render: (v) => v.region || '—' },
          {
            key: 'actions',
            header: 'Actions',
            align: 'right',
            render: (v) => (
              <div className="flex justify-end gap-1">
                <button
                  type="button"
                  aria-label="Modifier"
                  className="cursor-pointer rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                  onClick={() => setForm({ ...v })}
                >
                  <Pencil className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="Supprimer"
                  className="cursor-pointer rounded-lg p-2 text-red-700 hover:bg-red-50"
                  onClick={() => setRemoveId(v.id)}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            ),
          },
        ]}
      />

      <Modal
        open={!!form}
        title={form?.id ? 'Modifier le véhicule' : 'Nouveau véhicule'}
        onClose={() => setForm(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setForm(null)}>
              Annuler
            </Button>
            <Button onClick={submit}>Enregistrer</Button>
          </>
        }
      >
        {form && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Matricule" required>
              <Input
                value={form.matricule}
                onChange={(e) => setForm({ ...form, matricule: e.target.value })}
              />
            </Field>
            <Field label="Marque" required>
              <Input
                value={form.marque}
                onChange={(e) => setForm({ ...form, marque: e.target.value })}
              />
            </Field>
            <Field label="État" required>
              <Select
                value={form.etat}
                onChange={(e) => setForm({ ...form, etat: e.target.value as VehicleEtat })}
              >
                {(Object.keys(ETAT_LABEL) as VehicleEtat[]).map((k) => (
                  <option key={k} value={k}>
                    {ETAT_LABEL[k]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Taux de carburant (%)" required>
              <Input
                type="number"
                min={0}
                max={100}
                value={form.tauxCarburant}
                onChange={(e) =>
                  setForm({ ...form, tauxCarburant: Number(e.target.value) })
                }
              />
            </Field>
            <Field label="Directeur régional" required>
              <Select
                value={form.directeurId}
                disabled={session?.role === 'dr'}
                onChange={(e) => setForm({ ...form, directeurId: e.target.value })}
              >
                <option value="">Choisir…</option>
                {drOptions.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.prenom} {d.nom} ({d.region})
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={!!removeId}
        onClose={() => setRemoveId(null)}
        onConfirm={async () => {
          if (removeId) {
            try {
              await del('vehicles', removeId)
              toast('Véhicule supprimé.')
            } catch (e) {
              toast(e instanceof Error ? e.message : 'Suppression impossible.', 'error')
            }
          }
          setRemoveId(null)
        }}
      />
    </>
  )
}
