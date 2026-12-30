import { runtime } from '@/app/runtime'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { Button } from '@/components/ui/button'
import { message, workspace, useLocal, saveBeforeUpdate } from '@/app/local'
import { exportFile } from '@/app/files'
import { platform } from '@/app/platform'
import { useSync } from '@/app/sync'
import { quotaFailure } from '@/utils/browser'

const format = (n: number) =>
  new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }).format(n / 1048576) + ' MB'
export default function OfflinePanel({ account }: { account: boolean }) {
  const { install, standalone, waiting, failure } = useSyncExternalStore(
    platform.subscribe,
    platform.snapshot,
  )
  const [storage, show] = useState<StorageEstimate>()
  const [persistent, keep] = useState<boolean>()
  const [busy, work] = useState('')
  const [error, fail] = useState('')
  const [notice, say] = useState('')
  const { info, busy: syncing } = useSync()
  const [version, refresh] = useState(0)
  const pending = useLocal((repo) => repo.sync.pendingCount(), String(version))
  const count = info?.pending ?? pending.value
  useEffect(() => {
    let active = true
    const read = () => {
      void navigator.storage
        ?.estimate?.()
        .then((s) => {
          if (active) show(s)
        })
        .catch(() => {})
      void navigator.storage
        ?.persisted?.()
        .then((s) => {
          if (active) keep(s)
        })
        .catch(() => {})
    }
    read()
    const timer = setInterval(read, 30000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [version])
  async function task(label: string, fn: () => Promise<string>) {
    work(label)
    fail('')
    say('')
    try {
      say(await fn())
    } catch (e) {
      fail(message(e))
    } finally {
      work('')
      refresh((v) => v + 1)
    }
  }
  return (
    <section className="panel settings stack w-full">
      <h2>Ứng dụng và dữ liệu trên máy</h2>
      {runtime.bundled ? null : standalone ? (
        <p>
          Đang mở ở chế độ ứng dụng. Nếu cửa sổ Google không mở, hãy cho phép cửa sổ bật lên hoặc
          kết nối trong trình duyệt. Dữ liệu trên máy có thể nằm riêng ở mỗi nơi.
        </p>
      ) : install ? (
        <Button
          disabled={!!busy}
          onClick={() =>
            void task('Đang mở trình cài đặt…', async () => {
              await platform.install()
              return ''
            })
          }
        >
          Cài Quiz Studio
        </Button>
      ) : (
        <details>
          <summary>Cách cài Quiz Studio</summary>
          <p>
            Trên Chrome hoặc Edge, mở menu và chọn cài ứng dụng. Trên iPhone hoặc iPad, mở trong
            Safari, chọn Chia sẻ rồi Thêm vào Màn hình chính.
          </p>
        </details>
      )}
      {failure && (
        <p role="alert">
          Chưa lưu được ứng dụng để mở ngoại tuyến. Kiểm tra mạng và dung lượng trống.
        </p>
      )}
      {waiting && (
        <div className="stack">
          <p>
            Có bản mới. Hãy lưu bài ở các tab khác rồi đóng chúng. Trang này sẽ tải lại khi cập
            nhật.
          </p>
          <Button
            disabled={!!busy || syncing}
            onClick={() =>
              void task('Đang lưu và cập nhật…', async () => {
                await saveBeforeUpdate()
                await platform.apply()
                return ''
              })
            }
          >
            Lưu và cập nhật
          </Button>
        </div>
      )}
      {storage?.quota !== undefined && storage.usage !== undefined && (
        <>
          <div>
            Đã dùng khoảng {format(storage.usage)} / {format(storage.quota)}
            <progress
              aria-label="Dung lượng đã dùng"
              max={Math.max(1, storage.quota)}
              value={storage.usage}
            />
          </div>
          {storage.usage >= storage.quota * 0.85 && (
            <p role="alert">Dung lượng sắp đầy. Hãy sao lưu trước khi giải phóng dung lượng.</p>
          )}
        </>
      )}
      {runtime.bundled ? null : persistent ? (
        <p>Trình duyệt đã cấp quyền lưu trữ lâu dài.</p>
      ) : (
        typeof navigator.storage?.persist === 'function' && (
          <Button
            disabled={!!busy}
            variant="outline"
            onClick={() =>
              void task('Đang xin quyền…', async () => {
                const ok = await navigator.storage.persist()
                keep(ok)
                return ok ? '' : 'Chưa được cấp quyền. Hãy giữ một bản sao lưu.'
              })
            }
          >
            Xin quyền lưu trữ lâu dài
          </Button>
        )
      )}
      <h3>Sao lưu {account ? 'tài khoản này' : 'dữ liệu khách'}</h3>
      <p>
        {!!count &&
          (account ? count + ' thay đổi chưa đồng bộ. ' : 'Dữ liệu khách chỉ có trên máy. ')}
        {runtime.bundled
          ? 'Gỡ ứng dụng có thể làm mất bài chưa đồng bộ.'
          : 'Xóa dữ liệu trang có thể làm mất bài chưa đồng bộ.'}{' '}
        Hãy lưu tệp sao lưu ở nơi an toàn vì tệp không được mã hóa.
      </p>
      <Button
        disabled={!!busy}
        variant="outline"
        onClick={() =>
          void task('Đang tạo tệp…', async () => {
            const file = await (await workspace()).backup.exportFile()
            await exportFile(
              'quiz-studio-' + new Date().toISOString().slice(0, 10) + '.quizbackup',
              file,
            )
            if (runtime.bundled) return 'Hãy kiểm tra tệp tại nơi bạn chọn lưu.'
            return 'Đã tạo bản sao. Hãy kiểm tra tệp trong thư mục tải về.'
          })
        }
      >
        Xuất bản sao lưu
      </Button>
      <label>
        Nhập bản sao lưu
        <input
          className="block w-full py-2"
          type="file"
          disabled={!!busy || syncing}
          accept={runtime.bundled ? '*/*' : '.quizbackup,application/octet-stream'}
          onChange={(e) => {
            const file = e.currentTarget.files?.[0]
            e.currentTarget.value = ''
            if (
              !file ||
              !confirm(
                'Chỉ nhập tệp bạn tin cậy. Gộp đề, lịch sử, phiên và cả thao tác xóa đã lưu vào hồ sơ này? ' +
                  (account ? 'Thay đổi sẽ được đồng bộ khi kết nối Drive.' : ''),
              )
            )
              return
            void task('Đang kiểm tra và khôi phục…', async () => {
              try {
                const added = await (await workspace()).backup.importFile(file)
                window.dispatchEvent(new Event('quiz-refresh'))
                return added ? 'Đã khôi phục. Mở thư viện để xem đề.' : 'Không có dữ liệu mới.'
              } catch (e) {
                if (
                  quotaFailure(e) ||
                  (e instanceof Error && e.message.startsWith('Bản sao lưu thuộc'))
                )
                  throw e
                throw new Error(
                  'Không thể khôi phục. Kiểm tra định dạng và phiên bản tệp. Dữ liệu cũ vẫn được giữ.',
                  { cause: e },
                )
              }
            })
          }}
        />
      </label>
      {(busy || notice) && <p role="status">{busy || notice}</p>}
      {error && <p role="alert">{error}</p>}
    </section>
  )
}
