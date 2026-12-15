import { For, Show, createMemo, createResource, createSignal } from "solid-js";
import { Check, Circle, ListTodo, Plus, Search, Sparkles, Trash2 } from "lucide-solid";

type Todo = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
};
type Filter = "all" | "active" | "completed";

async function fetchTodos(): Promise<Todo[]> {
  const response = await fetch("/api/todos");
  if (!response.ok) throw new Error("Could not load your todos.");
  return response.json();
}

export default function App() {
  const [todos, { refetch, mutate }] = createResource(fetchTodos);
  const [title, setTitle] = createSignal("");
  const [filter, setFilter] = createSignal<Filter>("all");
  const [search, setSearch] = createSignal("");
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal("");

  const items = createMemo(() => {
    const query = search().trim().toLowerCase();
    return (todos() ?? []).filter((todo) => {
      const matchesFilter =
        filter() === "all" ||
        (filter() === "active" && !todo.completed) ||
        (filter() === "completed" && todo.completed);
      return matchesFilter && todo.title.toLowerCase().includes(query);
    });
  });

  const completedCount = createMemo(() => (todos() ?? []).filter((todo) => todo.completed).length);
  const totalCount = createMemo(() => (todos() ?? []).length);
  const remaining = createMemo(() => totalCount() - completedCount());
  const progress = createMemo(() => totalCount() ? Math.round((completedCount() / totalCount()) * 100) : 0);

  async function addTodo(event: SubmitEvent) {
    event.preventDefault();
    const value = title().trim();
    if (!value || busy()) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: value })
      });
      if (!response.ok) throw new Error((await response.json()).message ?? "Could not add todo.");
      const created: Todo = await response.json();
      mutate((current) => [...(current ?? []), created]);
      setTitle("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleTodo(todo: Todo) {
    setError("");
    const previous = todos() ?? [];
    mutate(previous.map((item) => item.id === todo.id ? { ...item, completed: !item.completed } : item));
    try {
      const response = await fetch(`/api/todos/${todo.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !todo.completed })
      });
      if (!response.ok) throw new Error("Could not update todo.");
    } catch (err) {
      mutate(previous);
      setError(err instanceof Error ? err.message : "Could not update todo.");
    }
  }

  async function deleteTodo(todo: Todo) {
    setError("");
    const previous = todos() ?? [];
    mutate(previous.filter((item) => item.id !== todo.id));
    try {
      const response = await fetch(`/api/todos/${todo.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Could not delete todo.");
    } catch (err) {
      mutate(previous);
      setError(err instanceof Error ? err.message : "Could not delete todo.");
    }
  }

  return (
    <main class="min-h-screen px-4 py-10 sm:px-6">
      <div class="mx-auto max-w-3xl">
        <header class="mb-10 flex items-center justify-between">
          <a class="flex items-center gap-3" href="/">
            <span class="grid h-11 w-11 place-items-center rounded-2xl bg-violet-500 text-white shadow-lg shadow-violet-500/20">
              <ListTodo size={23} />
            </span>
            <span>
              <span class="block text-lg font-bold tracking-tight text-white">momentum</span>
              <span class="block text-xs text-slate-400">A little progress every day.</span>
            </span>
          </a>
          <span class="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300">Your personal workspace</span>
        </header>

        <section class="mb-7">
          <div class="mb-2 flex items-center gap-2 text-sm font-medium text-violet-300">
            <Sparkles size={16} /> YOUR DAILY FOCUS
          </div>
          <h1 class="text-4xl font-bold tracking-tight text-white sm:text-5xl">Make today<br class="sm:hidden" /> count.</h1>
          <p class="mt-3 max-w-lg text-sm leading-6 text-slate-400">Capture what matters, keep your focus, and turn small steps into meaningful progress.</p>
        </section>

        <section class="mb-6 grid grid-cols-3 gap-3">
          <div class="stat-card"><p class="stat-label">Total tasks</p><p class="stat-value">{totalCount()}</p></div>
          <div class="stat-card"><p class="stat-label">Remaining</p><p class="stat-value">{remaining()}</p></div>
          <div class="stat-card"><p class="stat-label">Completed</p><p class="stat-value">{completedCount()}</p></div>
        </section>

        <section class="panel mb-5 p-5 sm:p-6">
          <div class="mb-4 flex items-center justify-between">
            <div>
              <h2 class="font-semibold text-white">Your progress</h2>
              <p class="mt-1 text-xs text-slate-400">{completedCount()} of {totalCount()} tasks completed</p>
            </div>
            <span class="text-2xl font-bold text-violet-300">{progress()}%</span>
          </div>
          <div class="h-2 overflow-hidden rounded-full bg-slate-700/70">
            <div class="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-400 transition-all duration-500" style={{ width: `${progress()}%` }} />
          </div>
        </section>

        <section class="panel p-5 sm:p-6">
          <h2 class="mb-4 text-lg font-semibold text-white">Add a task</h2>
          <form class="flex gap-2" onSubmit={addTodo}>
            <input
              class="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-violet-400 focus:ring-2 focus:ring-violet-400/15"
              placeholder="What needs to get done?"
              maxlength="240"
              value={title()}
              onInput={(event) => setTitle(event.currentTarget.value)}
            />
            <button class="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50" type="submit" disabled={!title().trim() || busy()}>
              <Plus size={18} /><span class="hidden sm:inline">Add task</span>
            </button>
          </form>

          <div class="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div class="flex rounded-xl bg-slate-950/60 p-1">
              <For each={(["all", "active", "completed"] as Filter[])}>
                {(value) => <button class={`filter-button ${filter() === value ? "filter-active" : ""}`} onClick={() => setFilter(value)}>{value[0].toUpperCase() + value.slice(1)}</button>}
              </For>
            </div>
            <label class="relative block sm:w-52">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input class="w-full rounded-xl border border-white/10 bg-slate-950/60 py-2.5 pl-9 pr-3 text-xs text-white outline-none placeholder:text-slate-500 focus:border-violet-400" placeholder="Search tasks..." value={search()} onInput={(event) => setSearch(event.currentTarget.value)} />
            </label>
          </div>

          <Show when={error()}>
            <p class="mt-4 rounded-lg border border-rose-400/20 bg-rose-400/10 px-3 py-2 text-sm text-rose-300">{error()}</p>
          </Show>

          <Show when={!todos.loading} fallback={<div class="py-14 text-center text-sm text-slate-400">Loading your tasks...</div>}>
            <Show when={!todos.error} fallback={<div class="py-12 text-center text-sm text-rose-300">Could not connect to the backend. Check that the server and Neon database are configured.</div>}>
              <div class="mt-4 divide-y divide-white/[0.06]">
                <Show when={items().length > 0} fallback={
                  <div class="py-12 text-center">
                    <span class="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-white/5 text-slate-500"><ListTodo size={22} /></span>
                    <p class="font-medium text-slate-300">{search() ? "No matching tasks" : "Nothing here yet"}</p>
                    <p class="mt-1 text-xs text-slate-500">{search() ? "Try another search." : "Add a task above to get started."}</p>
                  </div>
                }>
                  <For each={items()}>
                    {(todo) => (
                      <div class="group flex items-center gap-3 py-3.5">
                        <button class={`grid h-6 w-6 shrink-0 place-items-center rounded-full border transition ${todo.completed ? "border-emerald-400 bg-emerald-400 text-slate-950" : "border-slate-500 text-transparent hover:border-violet-300"}`} aria-label={todo.completed ? "Mark as active" : "Mark as completed"} onClick={() => toggleTodo(todo)}>
                          <Show when={todo.completed} fallback={<Circle size={13} />}><Check size={14} strokeWidth={3} /></Show>
                        </button>
                        <span class={`min-w-0 flex-1 break-words text-sm ${todo.completed ? "text-slate-500 line-through" : "text-slate-200"}`}>{todo.title}</span>
                        <button class="rounded-lg p-2 text-slate-600 opacity-100 transition hover:bg-rose-400/10 hover:text-rose-300 sm:opacity-0 sm:group-hover:opacity-100" aria-label="Delete task" onClick={() => deleteTodo(todo)}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                  </For>
                </Show>
              </div>
            </Show>
          </Show>
        </section>
        <footer class="py-6 text-center text-xs text-slate-600">Built for focus. Powered by SolidJS, Fastify & Neon.</footer>
      </div>
    </main>
  );
}
