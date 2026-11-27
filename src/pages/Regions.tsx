import { useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import type { Region } from '../data/types'
import { Button } from '../components/ui/Button'
import { ConfirmModal, Modal } from '../components/ui/Modal'
import { DataTable } from '../components/ui/DataTable'
import { Field, Input, Select } from '../components/ui/Field'
import { PageHeader } from '../components/ui/PageHeader'

const empty = (): Region => ({
  id: '',
  nom: '',
  adresse: '',
  directeurId: '',
})

export function Regions() {
  const { db, save, del, toast } = useApp()
  const [form, setForm] = useState<Region | null>(null)
  const [removeId, setRemoveId] = useState<string | null>(null)

  const rows = useMemo(() => db.regions, [db.regions])

  const submit = async () => {
    if (!form) return
    if (!form.nom.trim()) {
      toast('Veuillez saisir le nom de la région.', 'error')
      return
    }
    try {
      await save('regions', { ...form, id: form.id || '' })
      toast(form.id ? 'Région mise à jour.' : 'Région créée.')
      setForm(null)
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Erreur lors de l’enregistrement.', 'error')
    }
  }

  return (
    <>
      <PageHeader
        title="Régions"
        subtitle="Gérez les régions STEG et leur directeur régional."
        actions={
          <Button onClick={() => setForm(empty())}>
            <Plus className="size-4" /> Nouvelle région
          </Button>
        }
      />

      <DataTable
        rows={rows}
        searchKeys={[
          (r) => r.nom,
          (r) => r.adresse,
          (r) => {
            const dr = db.drs.find((d) => d.id === r.directeurId)
            return dr ? `${dr.prenom} ${dr.nom}` : ''
          },
        ]}
        columns={[
          {
            key: 'nom',
            header: 'Nom',
            render: (r) => <span className="font-semibold text-slate-900">{r.nom}</span>,
          },
          { key: 'adresse', header: 'Adresse', render: (r) => r.adresse || '—' },
          {
            key: 'directeur',
            header: 'Directeur régional',
            render: (r) => {
              const dr = db.drs.find((d) => d.id === r.directeurId)
              return dr ? `${dr.prenom} ${dr.nom}` : '—'
            },
          },
          {
            key: 'actions',
            header: 'Actions',
            align: 'right',
            render: (r) => (
              <div className="flex justify-end gap-1">
                <button
                  type="button"
                  aria-label="Modifier"
                  className="cursor-pointer rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                  onClick={() => setForm({ ...r })}
                >
                  <Pencil className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="Supprimer"
                  className="cursor-pointer rounded-lg p-2 text-red-700 hover:bg-red-50"
                  onClick={() => setRemoveId(r.id)}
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
        title={form?.id ? 'Modifier la région' : 'Nouvelle région'}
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
            <Field label="Nom" required>
              <Input
                value={form.nom}
                onChange={(e) => setForm({ ...form, nom: e.target.value })}
              />
            </Field>
            <Field label="Directeur régional">
              <Select
                value={form.directeurId}
                onChange={(e) => setForm({ ...form, directeurId: e.target.value })}
              >
                <option value="">Aucun</option>
                {db.drs.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.prenom} {d.nom}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Adresse">
              <Input
                value={form.adresse}
                onChange={(e) => setForm({ ...form, adresse: e.target.value })}
              />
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
              await del('regions', removeId)
              toast('Région supprimée.')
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
