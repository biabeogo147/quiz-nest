import { useAccount } from '@/app/google'
import OfflinePanel from './OfflinePanel'
import DrivePanel from './DrivePanel'
import { Moon, Sun } from 'lucide-react'
import type { Theme } from '@/hooks/use-theme'
import { Input } from '@/components/ui/input'
export default function Settings({
  theme,
  onChange,
}: {
  theme: Theme
  onChange: (value: Theme) => void
}) {
  const { account } = useAccount()
  return (
    <div className="stack">
      <section className="panel settings w-full">
        <fieldset>
          <legend>Giao diện</legend>
          <p>Áp dụng trên thiết bị này.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            {(['light', 'dark'] as const).map((value) => {
              const Icon = value === 'light' ? Sun : Moon
              return (
                <label
                  key={value}
                  className="flex min-h-12 cursor-pointer items-center gap-3 rounded-full border-2 px-5 font-bold has-checked:bg-accent"
                >
                  <Input
                    className="size-5 min-h-0 cursor-pointer accent-primary"
                    type="radio"
                    name="theme"
                    value={value}
                    checked={theme === value}
                    onChange={() => onChange(value)}
                  />
                  <Icon size={20} aria-hidden />
                  {value === 'light' ? 'Sáng' : 'Tối'}
                </label>
              )
            })}
          </div>
        </fieldset>
      </section>
      <OfflinePanel key={account?.permissionId ?? 'guest'} account={!!account} />
      <DrivePanel />
      <p className="text-center text-sm">Phiên bản v{import.meta.env.APP_VERSION}</p>
    </div>
  )
}
