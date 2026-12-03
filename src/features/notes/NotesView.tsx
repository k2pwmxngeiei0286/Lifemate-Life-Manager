import { type Dispatch, type FormEvent, type SetStateAction, useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import { DEFAULT_NOTE_COLOR } from '@/constants/initialData'
import { useLanguage } from '@/i18n/LanguageContext'
import { translateNoteDate } from '@/i18n/translations'
import type { Note, Todo } from '@/types/life'
import { createUniqueId } from '@/utils/id'
import { NoteModal } from './NoteModal'

const NOTE_TABS = ['all', 'journal', 'tasks'] as const

/** นับจำนวนคำในข้อความโน้ตอย่างปลอดภัย (คืนค่า 0 เมื่อข้อความว่าง) */
function countWords(text: string): number {
  const trimmed = text.trim()
  if (!trimmed) {
    return 0
  }
  return trimmed.split(/\s+/).length
}

export interface NotesViewProps {
  notes: Note[]
  setNotes: Dispatch<SetStateAction<Note[]>>
  todos: Todo[]
  setTodos: Dispatch<SetStateAction<Todo[]>>
  onRegisterUndo: (label: string, restore: () => void) => void
}

/** หน้าบันทึกย่อและรายการสิ่งที่ต้องทำ ("My intentions") */
export function NotesView({ notes, setNotes, todos, setTodos, onRegisterUndo }: NotesViewProps) {
  const { language, t } = useLanguage()
  const [tab, setTab] = useState<'all' | 'journal' | 'tasks'>('all')
  const [newTodo, setNewTodo] = useState('')
  const [editingNote, setEditingNote] = useState<Note | null>(null)
  const [search, setSearch] = useState('')

  const addTodo = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = newTodo.trim()
    if (!trimmed) {
      return
    }
    setTodos((all) => [...all, { id: createUniqueId(), text: trimmed, done: false }])
    setNewTodo('')
  }

  const deleteTodo = (id: number) => {
    const target = todos.find((item) => item.id === id)
    if (!target) {
      return
    }
    setTodos((all) => all.filter((item) => item.id !== id))
    onRegisterUndo(target.text, () => {
      setTodos((all) => (all.some((item) => item.id === target.id) ? all : [...all, target]))
    })
  }

  const clearCompletedTodos = () => {
    const completed = todos.filter((item) => item.done)
    if (completed.length === 0) {
      return
    }
    setTodos((all) => all.filter((item) => !item.done))
    onRegisterUndo(`${completed.length} ${t.notes.tabs.tasks}`, () => {
      setTodos((all) => {
        const existingIds = new Set(all.map((item) => item.id))
        const restored = completed.filter((item) => !existingIds.has(item.id))
        return [...all, ...restored]
      })
    })
  }

  const saveNote = (event: FormEvent) => {
    event.preventDefault()
    const trimmedTitle = editingNote?.title.trim()
    if (!editingNote || !trimmedTitle) {
      return
    }
    const nextNote: Note = { ...editingNote, title: trimmedTitle }
    setNotes((all) =>
      nextNote.id
        ? all.map((note) => (note.id === nextNote.id ? nextNote : note))
        : [{ ...nextNote, id: createUniqueId() }, ...all],
    )
    setEditingNote(null)
  }

  const deleteNote = (id: number) => {
    const target = notes.find((note) => note.id === id)
    if (!target) {
      return
    }
    setNotes((all) => all.filter((note) => note.id !== id))
    setEditingNote(null)
    onRegisterUndo(target.title, () => {
      setNotes((all) => (all.some((note) => note.id === target.id) ? all : [target, ...all]))
    })
  }

  const filteredNotes = notes.filter((note) =>
    `${note.title} ${note.body}`.toLowerCase().includes(search.toLowerCase()),
  )
  const openIntentionsCount = todos.filter((todo) => !todo.done).length
  const completedIntentionsCount = todos.length - openIntentionsCount
  const completionPercent =
    todos.length > 0 ? Math.round((completedIntentionsCount / todos.length) * 100) : 0

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="segmented" role="tablist" aria-label={t.notes.filterAria}>
          {NOTE_TABS.map((currentTab) => (
            <button
              key={currentTab}
              type="button"
              role="tab"
              aria-selected={tab === currentTab}
              onClick={() => setTab(currentTab)}
              className={tab === currentTab ? 'selected' : ''}
            >
              {t.notes.tabs[currentTab]}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="primary-button"
          onClick={() =>
            setEditingNote({ id: 0, title: '', body: '', color: DEFAULT_NOTE_COLOR, date: 'Today' })
          }
        >
          <Icon name="plus" size={17} /> {t.notes.newNote}
        </button>
      </div>

      <div className={`notes-layout ${tab === 'all' ? '' : 'notes-layout--single'}`}>
        {tab !== 'tasks' && (
          <section className="min-w-0">
            <div className="search-field mb-4 flex items-center gap-2 rounded-2xl border border-line bg-white px-4 py-3 shadow-sm transition">
              <Icon name="search" size={18} className="text-muted" />
              <input
                className="w-full bg-transparent text-sm outline-none"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t.notes.searchPlaceholder}
                aria-label={t.notes.searchAria}
              />
            </div>
            {filteredNotes.length === 0 && search.trim() !== '' && (
              <p className="mb-4 text-sm text-muted">{t.notes.noSearchResults(search.trim())}</p>
            )}
            <div className="notes-grid">
              {filteredNotes.map((note) => (
                <article key={note.id} className={`note-card note-${note.color}`}>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
                      {translateNoteDate(language, note.date)}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setEditingNote(note)}
                        className="rounded-full p-1 hover:bg-white/50"
                        aria-label={t.notes.editNoteAria(note.title)}
                      >
                        <Icon name="more" size={17} />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteNote(note.id)}
                        className="rounded-full p-1 text-muted transition hover:bg-white/50 hover:text-coral"
                        aria-label={t.notes.deleteNoteAria(note.title)}
                      >
                        <Icon name="trash" size={16} />
                      </button>
                    </div>
                  </div>
                  <h2 className="mt-7 font-display text-xl font-semibold">{note.title}</h2>
                  <p className="mt-3 whitespace-pre-line text-sm leading-6 text-[#655a57]">
                    {note.body}
                  </p>
                  <div className="mt-auto pt-7">
                    <span className="text-xs font-semibold text-muted">
                      {t.notes.wordCount(countWords(note.body))}
                    </span>
                  </div>
                </article>
              ))}
              <button
                type="button"
                onClick={() =>
                  setEditingNote({ id: 0, title: '', body: '', color: 'mint', date: 'Today' })
                }
                className="grid min-h-[220px] place-items-center rounded-[24px] border-2 border-dashed border-line text-muted transition hover:border-coral hover:bg-blush/30 hover:text-coral"
              >
                <span className="text-center">
                  <span className="mx-auto mb-2 grid h-10 w-10 place-items-center rounded-full bg-white">
                    <Icon name="plus" />
                  </span>
                  <span className="text-sm font-bold">{t.notes.captureThought}</span>
                </span>
              </button>
            </div>
          </section>
        )}

        {tab !== 'journal' && (
          <aside className="panel-card panel-card--lg h-fit">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.16em] text-coral">
                  {t.notes.today}
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold">{t.notes.myIntentions}</h2>
              </div>
              <div className="grid h-12 w-12 place-items-center rounded-full bg-[#fbe4aa] text-[#946d14]">
                <span className="font-display text-lg font-bold">{openIntentionsCount}</span>
              </div>
            </div>
            <div className="my-5 h-px bg-line" />
            <div className="space-y-2">
              {todos.map((todo) => (
                <div
                  key={todo.id}
                  className="group flex items-center gap-3 rounded-xl p-2 transition hover:bg-cream"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setTodos((all) =>
                        all.map((item) =>
                          item.id === todo.id ? { ...item, done: !item.done } : item,
                        ),
                      )
                    }
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-full transition ${
                      todo.done
                        ? 'bg-coral text-white'
                        : 'border-2 border-[#d9ccc8] hover:border-coral'
                    }`}
                    aria-pressed={todo.done}
                    aria-label={
                      todo.done
                        ? t.notes.markIncomplete(todo.text)
                        : t.notes.markComplete(todo.text)
                    }
                  >
                    {todo.done && <Icon name="check" size={14} />}
                  </button>
                  <span
                    className={`flex-1 text-sm ${
                      todo.done ? 'text-muted line-through' : 'font-semibold'
                    }`}
                  >
                    {todo.text}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteTodo(todo.id)}
                    className="text-muted opacity-100 transition hover:text-coral focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                    aria-label={t.notes.deleteTodo(todo.text)}
                  >
                    <Icon name="close" size={15} />
                  </button>
                </div>
              ))}
              {todos.length === 0 && (
                <p className="py-3 text-center text-xs text-muted">{t.notes.noTodosYet}</p>
              )}
            </div>
            {completedIntentionsCount > 0 && (
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={clearCompletedTodos}
                  className="text-xs font-bold text-coral hover:underline"
                >
                  {t.notes.clearCompleted}
                </button>
              </div>
            )}
            <form onSubmit={addTodo} className="mt-4 flex gap-2 border-t border-line pt-4">
              <input
                value={newTodo}
                onChange={(event) => setNewTodo(event.target.value)}
                className="min-w-0 flex-1 rounded-xl bg-cream px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-coral/20"
                placeholder={t.notes.addPlaceholder}
                aria-label={t.notes.newTaskAria}
              />
              <button
                type="submit"
                className="grid h-10 w-10 place-items-center rounded-xl bg-ink text-white"
                aria-label={t.notes.addTaskAria}
              >
                <Icon name="plus" size={18} />
              </button>
            </form>
            <div className="mt-5 rounded-2xl bg-[#edf4e9] p-4 text-center">
              <p className="font-display text-lg font-semibold">{t.notes.doingGreat}</p>
              <p className="mt-1 text-xs text-muted">
                {t.notes.completionPercent(completionPercent)}
              </p>
            </div>
          </aside>
        )}
      </div>

      {editingNote && (
        <NoteModal
          editingNote={editingNote}
          onChange={setEditingNote}
          onSave={saveNote}
          onDelete={deleteNote}
          onClose={() => setEditingNote(null)}
        />
      )}
    </div>
  )
}
