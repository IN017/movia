import type { ReactNode } from 'react'
import { Logo } from '../components/Logo'
import { Img } from '../components/ui'

export function AuthLayout({ title, subtitle, image, quote, children, wide }: { title: string; subtitle: string; image: string; quote: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <main className="flex flex-col px-5 py-8 sm:px-10 lg:px-16">
        <Logo />
        <div className={`mx-auto flex w-full flex-1 flex-col justify-center py-10 ${wide ? 'max-w-xl' : 'max-w-md'}`}>
          <h1 className="animate-fadeUp text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-2 text-mute">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
        <p className="text-center text-xs text-neutral-500">© {new Date().getFullYear()} MOVIA · Move-te hoje. Vive melhor amanhã.</p>
      </main>
      <aside className="relative hidden overflow-hidden lg:block" aria-hidden>
        <Img src={image} alt="" eager className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-ink/10" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/70 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-12">
          <p className="max-w-md text-3xl font-extrabold leading-tight">{quote}</p>
          <div className="mt-6 flex gap-8 text-sm">
            {[['+25 mil', 'membros activos'], ['1,2 M', 'treinos registados'], ['4,9 ★', 'avaliação média']].map(([a, b]) => (
              <div key={b}><p className="text-2xl font-extrabold text-lime">{a}</p><p className="text-mute">{b}</p></div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  )
}
