import { useState, useRef, useEffect } from 'react'
import { Cloud } from 'lucide-react'
import { configured, googleAuth, useAccount } from '@/app/google'
import { nativeProvider, identity, type Provider } from '@/services/auth/google'
import { DriveError } from '@/services/drive/client'
import { Button } from '@/components/ui/button'
import { SyncPanel } from '@/features/sync/SyncPanel'

export default function DrivePanel() {
  const { account, status } = useAccount()
  const [busy, wait] = useState(false),
    [notice, say] = useState(''),
    [problem, fail] = useState('')
  const [sdk, set] = useState<Provider | undefined>(nativeProvider)
  const controller = useRef<AbortController | null>(null)
  const connected = status === 'connected'
  useEffect(() => {
    if (connected) void identity().then(set, () => fail('Không tải được dịch vụ Google.'))
    return () => {
      controller.current?.abort()
    }
  }, [connected])
  async function run(work: () => Promise<string>) {
    wait(true)
    fail('')
    say('')
    try {
      say(await work())
    } catch (e) {
      fail(
        e instanceof DriveError
          ? e.code === 'invalid' && sdk && 'native' in sdk
            ? 'Bản cài này chưa có cấu hình Google hợp lệ. Bạn vẫn có thể học ngoại tuyến.'
            : e.code === 'conflict'
              ? 'Tài khoản khác với lần trước. Chọn Đổi tài khoản để chuyển.'
              : e.code === 'forbidden'
                ? 'Chưa đủ quyền. Hãy cấp quyền cho tệp đã chọn và dữ liệu riêng của Quiz Studio.'
                : e.message
          : 'Không kết nối được. Hãy thử lại.',
      )
    } finally {
      wait(false)
    }
  }
  function connect(change: boolean) {
    if (!sdk) return
    void run(async () => {
      await googleAuth.authorize(sdk, change)
      return 'Đã kết nối Google Drive.'
    })
  }
  return (
    <section className="panel settings w-full stack">
      <h2 className="row">
        <Cloud />
        Google Drive
      </h2>
      <div>
        <strong>
          {connected ? 'Đã kết nối' : status === 'required' ? 'Cần kết nối lại' : 'Chế độ khách'}
        </strong>
        {account && (
          <p>
            {account.emailAddress ??
              account.displayName ??
              'Tài khoản …' + account.permissionId.slice(-6)}
          </p>
        )}
      </div>
      <p>
        Khi kết nối, đề và tiến độ của tài khoản này tự đồng bộ với Drive. Dữ liệu khách chỉ được
        gửi khi bạn chọn nhập. Khi ngắt kết nối, thay đổi chưa gửi vẫn ở trên máy trong tài khoản
        này.
      </p>
      <SyncPanel key={account?.permissionId} />
      {!configured ? (
        <p>Chưa cấu hình Google Drive. Bạn vẫn có thể học ngoại tuyến.</p>
      ) : (
        <>
          {!sdk && (
            <>
              <p>
                Quiz Studio chỉ yêu cầu quyền với tệp bạn chọn hoặc ứng dụng tạo và vùng dữ liệu
                riêng trên Drive.
              </p>
              <Button
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    set(await identity())
                    return 'Chọn tài khoản để tiếp tục.'
                  })
                }
              >
                {status === 'required' ? 'Kết nối lại' : 'Kết nối Google Drive'}
              </Button>
            </>
          )}
          {sdk && (
            <div className="row">
              {!connected && (
                <Button disabled={busy} onClick={() => connect(false)}>
                  {account ? 'Cấp lại quyền' : 'Chọn tài khoản Google'}
                </Button>
              )}
              {connected && (
                <Button
                  disabled={busy}
                  onClick={() =>
                    run(async () => {
                      controller.current = new AbortController()
                      await googleAuth.test(controller.current.signal)
                      return 'Kết nối đang hoạt động.'
                    })
                  }
                >
                  Kiểm tra kết nối
                </Button>
              )}
              {account && (
                <Button variant="outline" disabled={busy} onClick={() => connect(true)}>
                  Đổi tài khoản
                </Button>
              )}
              {connected && (
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() => {
                    if (
                      confirm(
                        'Thu hồi quyền của Quiz Studio trên Google? Dữ liệu trên máy vẫn được giữ.',
                      )
                    )
                      void run(async () => {
                        await googleAuth.revoke(sdk)
                        return 'Đã thu hồi quyền.'
                      })
                  }}
                >
                  Thu hồi quyền
                </Button>
              )}
            </div>
          )}
          {status !== 'guest' && (
            <Button
              variant="outline"
              onClick={() => {
                googleAuth.disconnect()
                fail('')
                say('Đã trở về chế độ khách.')
              }}
            >
              Ngắt kết nối
            </Button>
          )}
        </>
      )}
      {busy && <p role="status">Đang kết nối…</p>}
      {notice && !busy && (status !== 'required' || notice === 'Chọn tài khoản để tiếp tục.') && (
        <p role="status">{notice}</p>
      )}
      {problem && <p role="alert">{problem}</p>}
    </section>
  )
}
