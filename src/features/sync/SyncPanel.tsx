import { useState } from 'react'
import { useSync } from '@/app/sync'
import { googleAuth, useAccount } from '@/app/google'
import { workspace, message, useLocal } from '@/app/local'
import { Button } from '@/components/ui/button'
import { download, exportFile } from '@/app/files'

export function SyncPanel() {
  const { label, online, info, busy, error, scheduler } = useSync()
  const { account, status } = useAccount()
  const [notice, say] = useState('')
  const [working, set] = useState(false)
  const guest = useLocal(
    async (repo) => (account ? [] : repo.sync.conflicts()),
    account?.permissionId,
  )
  const conflicts = account ? info?.conflicts : guest.value
  if (!account && !conflicts?.length) return null
  const last = info?.state?.lastSuccessAt
  async function act(task: () => Promise<string>) {
    set(true)
    say('')
    try {
      say(await task())
      window.dispatchEvent(new Event('quiz-refresh'))
    } catch (e) {
      say(message(e))
    } finally {
      set(false)
    }
  }
  return (
    <section className="stack" aria-label="Đồng bộ">
      {account && (
        <>
          <strong role="status">{label}</strong>
          {info && (
            <p>
              {info.pending} thay đổi đang chờ ·{' '}
              {last
                ? 'Lần đồng bộ gần nhất ' + new Date(last).toLocaleString('vi-VN')
                : 'Chưa đồng bộ lần nào trên máy này'}
            </p>
          )}
          {error && <p role="alert">{error}</p>}
          {info?.state?.archives?.map(({ key, createdAt, pending }) => (
            <details key={key}>
              <summary>
                Đã đặt lại theo Drive · {new Date(createdAt).toLocaleString('vi-VN')}
              </summary>
              <p>
                {pending
                  ? pending +
                    ' thay đổi chưa gửi được giữ riêng trên máy này. Bản xuất kèm dữ liệu cần để mở bài.'
                  : 'Bản trước khi đặt lại chỉ lưu trên máy này.'}{' '}
                Nhập lại bản sao sẽ đưa dữ liệu cũ lên Drive.
              </p>
              <Button
                variant="outline"
                disabled={working || busy}
                onClick={() =>
                  void act(async () => {
                    const local = (await workspace()).sync.local
                    if (!local || local.accountId !== account.permissionId)
                      throw new Error('Hãy kiểm tra lại tài khoản.')
                    const file = await local.archiveFile(key, pending > 0)
                    if (googleAuth.snapshot().account?.permissionId !== account.permissionId)
                      throw new Error('Tài khoản đã thay đổi.')
                    await exportFile('quiz-studio-' + key.slice(8) + '.quizbackup', file)
                    return 'Đã tạo bản sao. Hãy kiểm tra nơi lưu.'
                  })
                }
              >
                {pending ? 'Xuất phần chưa đồng bộ' : 'Xuất bản trước khi đặt lại'}
              </Button>
            </details>
          ))}
          <div className="row">
            <Button
              disabled={!scheduler || !online || busy || working}
              onClick={() => void scheduler?.run(true)}
            >
              {error ? 'Thử lại' : 'Đồng bộ ngay'}
            </Button>
            {status === 'connected' && (
              <Button
                variant="outline"
                disabled={working || busy}
                onClick={() => {
                  if (
                    confirm(
                      'Sao chép toàn bộ đề, lịch sử, phiên học và cài đặt của khách vào ' +
                        (account.emailAddress ?? account.displayName ?? account.permissionId) +
                        '? Dữ liệu sẽ được gửi lên Drive. Bản khách vẫn còn trên máy.',
                    )
                  )
                    void act(async () => {
                      const signal = googleAuth.signal
                      const repo = await workspace()
                      if (repo.sync.local?.accountId !== account.permissionId)
                        throw new Error('Tài khoản đã thay đổi.')
                      const count = await repo.sync.mergeGuest(signal)
                      scheduler?.schedule(0)
                      return count
                        ? 'Đã nhập vào thư viện trên máy.'
                        : 'Không có dữ liệu khách mới.'
                    })
                }}
              >
                Nhập dữ liệu khách
              </Button>
            )}
          </div>
        </>
      )}
      {notice && <p role="status">{notice}</p>}
      {!!conflicts?.length && <h3>Chọn bản cần giữ</h3>}
      {conflicts?.map((c) => (
        <section key={c.headsKey} className="stack panel break-words">
          <strong>{c.reason}</strong>
          <p>
            {c.entityKind === 'session'
              ? c.choices?.some((o) => !o.submitted)
                ? 'Chọn “Giữ cả các bài đang làm” để tiếp tục từng bản. Bài đã nộp vẫn còn trong lịch sử.'
                : 'Chọn bản để xem. Tất cả bài đã nộp vẫn còn trong lịch sử.'
              : 'Tải những bản cần lưu trước khi chọn đề dùng tiếp.'}
          </p>
          {c.choices?.map((choice) => {
            const canChoose = choice.submitted || !c.choices?.some((o) => o.submitted)
            const choose = (keep: boolean) =>
              void act(async () => {
                const repo = await workspace()
                if (repo.sync.local?.accountId !== account?.permissionId)
                  throw new Error('Tài khoản đã thay đổi.')
                await repo.sync.resolve(c, choice.id, keep)
                return 'Đã lưu lựa chọn trên máy.'
              })
            return (
              <div key={choice.id}>
                <p>{choice.label}</p>
                <div className="row">
                  {choice.revisionId && (
                    <Button
                      variant="outline"
                      onClick={() =>
                        void act(async () => {
                          const rev = await (
                            await workspace()
                          ).library.revision(c.entityId[0]!, choice.revisionId)
                          await download(
                            rev.deckId + '-' + rev.deckRevisionId + '.md',
                            rev.deck.markdownBytes,
                          )
                          return ''
                        })
                      }
                    >
                      Tải bản đề
                    </Button>
                  )}
                  {canChoose && (
                    <Button
                      disabled={working || busy}
                      onClick={() => {
                        if (
                          confirm(
                            c.entityKind === 'session'
                              ? 'Chỉ giữ bản này và dừng các bài khác của phiên này? Bài đã nộp vẫn còn trong lịch sử.'
                              : 'Dùng bản đề này trên các thiết bị sau khi đồng bộ?',
                          )
                        )
                          choose(false)
                      }}
                    >
                      Giữ bản này
                    </Button>
                  )}
                  {canChoose &&
                    c.entityKind === 'session' &&
                    c.choices?.some((o) => o.id !== choice.id && !o.submitted) && (
                      <Button
                        disabled={working || busy}
                        variant="outline"
                        onClick={() => choose(true)}
                      >
                        Giữ cả các bài đang làm
                      </Button>
                    )}
                </div>
              </div>
            )
          })}
        </section>
      ))}
    </section>
  )
}
