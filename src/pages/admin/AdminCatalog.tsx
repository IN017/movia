import { useEffect, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { Button, EmptyState, ErrorState, Input, Modal, PageHeader, Select, Skeleton, Textarea } from '../../components/ui'
import { adminApi } from '../../services/admin'

type Kind = 'plans' | 'foods' | 'tips' | 'challenges'
type Field = { key: string; label: string; type?: string; options?: string[] }
const configs: Record<Kind, { title: string; fields: Field[] }> = {
  plans: { title: 'Planos de treino', fields: [{ key: 'key', label: 'Código' }, { key: 'name', label: 'Nome' }, { key: 'focus', label: 'Foco' }, { key: 'level', label: 'Nível' }, { key: 'duration', label: 'Duração (min)', type: 'number' }, { key: 'kcal', label: 'Calorias estimadas', type: 'number' }, { key: 'image', label: 'Imagem (URL)' }] },
  foods: { title: 'Alimentos', fields: [{ key: 'ref', label: 'Código' }, { key: 'name', label: 'Nome' }, { key: 'unit', label: 'Porção' }, { key: 'kcal', label: 'Calorias', type: 'number' }, { key: 'p', label: 'Proteína (g)', type: 'number' }, { key: 'c', label: 'Hidratos (g)', type: 'number' }, { key: 'f', label: 'Gordura (g)', type: 'number' }] },
  tips: { title: 'Dicas de saúde', fields: [{ key: 'text', label: 'Dica', type: 'textarea' }] },
  challenges: { title: 'Desafios', fields: [{ key: 'key', label: 'Código' }, { key: 'title', label: 'Título' }, { key: 'description', label: 'Descrição', type: 'textarea' }, { key: 'days', label: 'Duração (dias)', type: 'number' }, { key: 'image', label: 'Imagem (URL)' }] },
}
const muscles = ['Peito', 'Costas', 'Pernas', 'Ombros', 'Braços', 'Core', 'Cardio']
const blankExercise = { ref: '', name: '', muscle: 'Peito', sets: '3', reps: '10–12', rest: '60', image: '', tip: '', position: '0' }

export default function AdminCatalog({ kind }: { kind: Kind }) {
  const config = configs[kind]
  const [items, setItems] = useState<any[] | null>(null)
  const [error, setError] = useState('')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<any | null>(null)
  const [form, setForm] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [activePlan, setActivePlan] = useState<any | null>(null)
  const [exerciseEdit, setExerciseEdit] = useState<any | null>(null)
  const [exerciseFormOpen, setExerciseFormOpen] = useState(false)
  const [exerciseForm, setExerciseForm] = useState(blankExercise)
  const [exerciseError, setExerciseError] = useState('')
  const [exerciseSaving, setExerciseSaving] = useState(false)
  const load = () => { setError(''); adminApi.catalog(kind).then(setItems).catch((e) => setError(e.message)) }
  useEffect(load, [kind])
  const openNew = () => { setEditing(null); setForm(Object.fromEntries(config.fields.map((f) => [f.key, '']))); setModal(true) }
  const openEdit = (item: any) => { setEditing(item); setForm(Object.fromEntries(config.fields.map((f) => [f.key, String(item[f.key] ?? '')]))); setModal(true) }
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true); setError('')
    const body = Object.fromEntries(config.fields.map((f) => [f.key, f.type === 'number' ? Number(form[f.key]) : form[f.key] ?? '']))
    try { if (editing) await adminApi.updateCatalog(kind, Number(editing.id), body); else await adminApi.createCatalog(kind, body); setModal(false); load() } catch (er) { setError((er as Error).message) } finally { setSaving(false) }
  }
  const remove = async (item: any) => { if (!window.confirm(`Eliminar “${item.name ?? item.title ?? item.text}”?`)) return; try { await adminApi.deleteCatalog(kind, Number(item.id)); load() } catch (e) { setError((e as Error).message) } }
  const showValue = (item: any) => kind === 'plans' ? `${item.focus} · ${item.level} · ${item.duration} min` : kind === 'foods' ? `${item.unit} · ${item.kcal} kcal` : kind === 'challenges' ? `${item.days} dias · ${item.description}` : item.text
  const exercises: any[] = activePlan?.Exercises ?? []
  const openExercise = (exercise?: any) => { setExerciseEdit(exercise ?? null); setExerciseFormOpen(true); setExerciseForm(exercise ? Object.fromEntries(Object.keys(blankExercise).map((key) => [key, String(exercise[key] ?? '')])) as typeof blankExercise : { ...blankExercise }); setExerciseError('') }
  const saveExercise = async (e: React.FormEvent) => {
    e.preventDefault(); if (!activePlan) return; setExerciseSaving(true)
    const data = { ...exerciseForm, sets: Number(exerciseForm.sets), rest: Number(exerciseForm.rest), position: Number(exerciseForm.position) }
    try { if (exerciseEdit) await adminApi.updateExercise(Number(exerciseEdit.id), data); else await adminApi.createExercise(Number(activePlan.id), data); const updated = await adminApi.catalog('plans'); setItems(updated); setActivePlan(updated.find((p: any) => p.id === activePlan.id)); setExerciseEdit(null); setExerciseFormOpen(false) } catch (e) { setExerciseError((e as Error).message) } finally { setExerciseSaving(false) }
  }
  const removeExercise = async (exercise: any) => { if (!window.confirm(`Eliminar o exercício “${exercise.name}”?`)) return; try { await adminApi.deleteExercise(Number(exercise.id)); const updated = await adminApi.catalog('plans'); setItems(updated); setActivePlan(updated.find((p: any) => p.id === activePlan.id)) } catch (e) { setExerciseError((e as Error).message) } }
  return <>
    <PageHeader title={config.title} subtitle="Mantém o conteúdo partilhado pela aplicação atualizado." action={<Button onClick={openNew}><Plus className="h-4 w-4" />Adicionar</Button>} />
    {error && <div className="mb-4"><ErrorState message={error} onRetry={load} /></div>}
    {!items ? <Skeleton className="h-64" /> : items.length === 0 ? <EmptyState title="Ainda não há registos" text="Adiciona o primeiro conteúdo para a aplicação." /> : <div className="grid gap-3">{items.map((item) => <article key={item.id} className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><p className="font-bold">{item.name ?? item.title ?? (kind === 'tips' ? `Dica #${item.id}` : item.ref ?? item.key)}</p><p className="mt-1 line-clamp-2 text-sm text-mute">{showValue(item)}</p></div><div className="flex flex-wrap gap-2">{kind === 'plans' && <Button variant="secondary" size="sm" onClick={() => { setActivePlan(item); setExerciseEdit(null); setExerciseFormOpen(false); setExerciseError('') }}>Exercícios ({item.Exercises?.length ?? 0})</Button>}<Button variant="outline" size="sm" onClick={() => openEdit(item)}><Pencil className="h-4 w-4" />Editar</Button><Button variant="danger" size="sm" onClick={() => remove(item)}><Trash2 className="h-4 w-4" />Eliminar</Button></div></article>)}</div>}
    <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Editar conteúdo' : 'Adicionar conteúdo'}><form onSubmit={save} className="space-y-4">{config.fields.map((field) => field.type === 'textarea' ? <Textarea key={field.key} label={field.label} value={form[field.key] ?? ''} onChange={(e) => setForm({ ...form, [field.key]: e.target.value })} required /> : <Input key={field.key} label={field.label} type={field.type ?? 'text'} value={form[field.key] ?? ''} onChange={(e) => setForm({ ...form, [field.key]: e.target.value })} required={field.key !== 'image'} />)}<Button type="submit" full loading={saving}>Guardar</Button></form></Modal>
    <Modal open={!!activePlan} onClose={() => { setActivePlan(null); setExerciseEdit(null); setExerciseFormOpen(false) }} title={`Exercícios · ${activePlan?.name ?? ''}`}>
      {exerciseError && <div className="mb-3"><ErrorState message={exerciseError} /></div>}
      {!exerciseEdit && <><Button className="mb-4" onClick={() => openExercise()}><Plus className="h-4 w-4" />Adicionar exercício</Button>{exercises.length === 0 ? <EmptyState title="Sem exercícios" /> : <div className="space-y-2">{exercises.map((ex) => <div key={ex.id} className="flex items-center justify-between gap-2 rounded-xl border border-line p-3"><div><p className="font-semibold">{ex.name}</p><p className="text-xs text-mute">{ex.muscle} · {ex.sets} séries · {ex.reps}</p></div><div className="flex gap-1"><Button variant="ghost" size="sm" onClick={() => openExercise(ex)} aria-label="Editar exercício"><Pencil className="h-4 w-4" /></Button><Button variant="danger" size="sm" onClick={() => removeExercise(ex)} aria-label="Eliminar exercício"><Trash2 className="h-4 w-4" /></Button></div></div>)}</div>}</>}
      {exerciseFormOpen ? <form onSubmit={saveExercise} className="mt-4 space-y-3 border-t border-line pt-4">
        <Input label="Código" value={exerciseForm.ref} onChange={(e) => setExerciseForm({ ...exerciseForm, ref: e.target.value })} required />
        <Input label="Nome" value={exerciseForm.name} onChange={(e) => setExerciseForm({ ...exerciseForm, name: e.target.value })} required />
        <Select label="Grupo muscular" value={exerciseForm.muscle} onChange={(e) => setExerciseForm({ ...exerciseForm, muscle: e.target.value })}>{muscles.map((m) => <option key={m}>{m}</option>)}</Select>
        <div className="grid grid-cols-3 gap-2"><Input label="Séries" type="number" value={exerciseForm.sets} onChange={(e) => setExerciseForm({ ...exerciseForm, sets: e.target.value })} required /><Input label="Repetições" value={exerciseForm.reps} onChange={(e) => setExerciseForm({ ...exerciseForm, reps: e.target.value })} required /><Input label="Descanso (s)" type="number" value={exerciseForm.rest} onChange={(e) => setExerciseForm({ ...exerciseForm, rest: e.target.value })} required /></div>
        <Input label="Imagem (URL)" value={exerciseForm.image} onChange={(e) => setExerciseForm({ ...exerciseForm, image: e.target.value })} /><Textarea label="Instrução" value={exerciseForm.tip} onChange={(e) => setExerciseForm({ ...exerciseForm, tip: e.target.value })} /><Input label="Posição" type="number" value={exerciseForm.position} onChange={(e) => setExerciseForm({ ...exerciseForm, position: e.target.value })} /><div className="flex gap-2"><Button type="submit" loading={exerciseSaving}>{exerciseEdit ? 'Guardar exercício' : 'Criar exercício'}</Button><Button type="button" variant="outline" onClick={() => { setExerciseEdit(null); setExerciseFormOpen(false) }}>Cancelar</Button></div>
      </form> : null}
    </Modal>
  </>
}
