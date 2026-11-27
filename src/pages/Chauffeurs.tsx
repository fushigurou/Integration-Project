import { useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import type { Driver } from '../data/types'
import { Button } from '../components/ui/Button'
import { ConfirmModal, Modal } from '../components/ui/Modal'
import { DataTable } from '../components/ui/DataTable'
import { Field, Input, Select } from '../components/ui/Field'
import { PageHeader } from '../components/ui/PageHeader'

const empty = (directeurId = ''): Driver => ({
  id: '',
  nom: '',
  prenom: '',
  email: '',
  tel: '',
  adresse: '',
  cin: '',
  directeurId,
  region: '',
})

export function Chauffeurs() {
  const { db, save, del, toast, scopedDirecteurId, session } = useApp()
  const [form, setForm] = useState<Driver | null>(null)
  const [removeId, setRemoveId] = useState<string | null>(null)

  const rows = useMemo(
    () => db.drivers.filter((d) => !scopedDirecteurId || d.directeurId === scopedDirecteurId),
    [db.drivers, scopedDirecteurId],
  )

  const drOptions = useMemo(() => {
    if (session?.role === 'dr') return db.drs.filter((d) => d.id === session.id)
    return db.drs
  }, [db.drs, session])

  const submit = async () => {
    if (!form) return
    if (!form.nom || !form.prenom || !form.email || !form.cin || !form.tel || !form.directeurId) {
      toast('Veuillez remplir les champs obligatoires.', 'error')
      return
    }
    try {
      await save('drivers', { ...form, id: form.id || '' })
      toast(form.id ? 'Chauffeur mis à jour.' : 'Chauffeur ajouté.')
      setForm(null)
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Erreur lors de l’enregistrement.', 'error')
    }
  }

  return (
    <>
      <PageHeader
        title="Chauffeurs"
        subtitle="Conducteurs rattachés aux directions régionales."
        actions={
          <Button onClick={() => setForm(empty(scopedDirecteurId ?? ''))}>
            <Plus className="size-4" /> Nouveau chauffeur
          </Button>
        }
      />

      <DataTable
        rows={rows}
        searchKeys={[
          (d) => `${d.prenom} ${d.nom}`,
          (d) => d.email,
          (d) => d.cin,
          (d) => d.region,
        ]}
        columns={[
          {
            key: 'nom',
            header: 'Nom',
            render: (d) => (
              <span className="font-semibold text-slate-900">
                {d.prenom} {d.nom}
              </span>
            ),
          },
          { key: 'email', header: 'Email', render: (d) => d.email },
          { key: 'tel', header: 'Téléphone', render: (d) => d.tel },
          { key: 'region', header: 'Région', render: (d) => d.region || '—' },
          {
            key: 'actions',
            header: 'Actions',
            align: 'right',
            render: (d) => (
              <div className="flex justify-end gap-1">
                <button
                  type="button"
                  aria-label="Modifier"
                  className="cursor-pointer rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                  onClick={() => setForm({ ...d })}
                >
                  <Pencil className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="Supprimer"
                  className="cursor-pointer rounded-lg p-2 text-red-700 hover:bg-red-50"
                  onClick={() => setRemoveId(d.id)}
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
        title={form?.id ? 'Modifier le chauffeur' : 'Nouveau chauffeur'}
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
            <Field label="Prénom" required>
              <Input value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} />
            </Field>
            <Field label="Nom" required>
              <Input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} />
            </Field>
            <Field label="Email" required>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </Field>
            <Field label="Téléphone" required>
              <Input value={form.tel} onChange={(e) => setForm({ ...form, tel: e.target.value })} />
            </Field>
            <Field label="CIN" required>
              <Input value={form.cin} onChange={(e) => setForm({ ...form, cin: e.target.value })} />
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
            <Field label="Adresse">
              <Input value={form.adresse} onChange={(e) => setForm({ ...form, adresse: e.target.value })} />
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
              await del('drivers', removeId)
              toast('Chauffeur supprimé.')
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
