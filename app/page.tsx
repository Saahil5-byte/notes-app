'use client'
import { useEffect, useState } from 'react'
import { backend } from '@/lib/backend'

type Note = { id: number; body: string; created_at: string }

export default function Home() {
  const [email, setEmail] = useState<string | null>(null)
  const [notes, setNotes] = useState<Note[]>([])
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState('')

  async function loadNotes() {
    const { data, error } = await backend().from('notes').select('id, body, created_at').order('id', { ascending: false })
    if (error) return setMessage('Could not load notes')
    setNotes((data ?? []) as Note[])
  }

  useEffect(() => {
    backend().auth.getSession().then(({ data }) => {
      setEmail(data.session?.user.email ?? null)
      if (data.session) loadNotes()
    })
  }, [])

  async function auth(form: FormData, isNew: boolean) {
    const user = { email: String(form.get('email')), password: String(form.get('password')) }
    const { error } = isNew
      ? await backend().auth.signUp.email(user)
      : await backend().auth.signIn.email(user)
    if (error) return setMessage(error.code ?? 'Failed')
    location.reload()
  }

  async function addNote(form: FormData) {
    const { error } = await backend().from('notes').insert({ body: String(form.get('body')) })
    setMessage(error ? 'Could not add note' : '')
    loadNotes()
  }

  async function removeNote(id: number) {
    const { error } = await backend().from('notes').delete().eq('id', id)
    setMessage(error ? 'Could not delete note' : '')
    loadNotes()
  }

  async function signOut() {
    await backend().auth.signOut()
    location.reload()
  }

  if (!email) {
    return (
      <main className="login">
        <form className="card" action={(f) => auth(f, false)}>
          <h1>CloudNotes</h1>
          <input name="email" type="email" placeholder="Email" required />
          <input name="password" type="password" placeholder="Password" required minLength={8} />
          <button>Sign in</button>
          <button className="ghost" formAction={(f) => auth(f, true)}>Create account</button>
          <p>{message}</p>
        </form>
      </main>
    )
  }

  const today = notes.filter((n) => new Date(n.created_at).toDateString() === new Date().toDateString()).length
  const shown = notes.filter((n) => n.body.toLowerCase().includes(search.toLowerCase()))

  return (
    <main>
      <header>
        <div><h1>CloudNotes</h1><small>{email}</small></div>
        <button className="ghost" onClick={signOut}>Sign out</button>
      </header>
      <section className="grid">
        <div className="card"><small>Total notes</small><b>{notes.length}</b></div>
        <div className="card"><small>Added today</small><b>{today}</b></div>
      </section>
      <form className="row" action={addNote}>
        <input name="body" placeholder="Write a new note" required />
        <button>Add</button>
      </form>
      <input placeholder="Search notes" value={search} onChange={(e) => setSearch(e.target.value)} />
      <p>{message}</p>
      <section className="grid">
        {shown.map((n) => (
          <article className="card" key={n.id}>
            <p>{n.body}</p>
            <small>{new Date(n.created_at).toLocaleString()}</small>
            <button className="ghost" onClick={() => removeNote(n.id)}>Delete</button>
          </article>
        ))}
      </section>
    </main>
  )
}
