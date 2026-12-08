export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col border-x border-zinc-200 dark:border-zinc-800">
      <header className="border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <h1 className="text-xl font-bold">Home</h1>
      </header>
      <section className="flex flex-1 items-center justify-center p-8 text-center text-zinc-500">
        <p>Your timeline will show up here.</p>
      </section>
    </main>
  );
}
