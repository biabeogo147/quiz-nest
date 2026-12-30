import { loadScript } from './google'
import { DriveError } from '../drive/client'
type Reply = { action: string; docs?: { id: string; name: string }[] }
type View = { setMimeTypes: (types: string) => View }
type Builder = {
  setDeveloperKey: (key: string) => Builder
  setAppId: (id: string) => Builder
  setOAuthToken: (value: string) => Builder
  addView: (v: View) => Builder
  enableFeature: (name: string) => Builder
  setCallback: (cb: (reply: Reply) => void) => Builder
  build: () => { setVisible: (visible: boolean) => void; dispose: () => void }
}
type SDK = {
  gapi: {
    load: (
      name: string,
      options: {
        callback: () => void
        onerror: () => void
        timeout: number
        ontimeout: () => void
      },
    ) => void
  }
  google: {
    picker: {
      PickerBuilder: new () => Builder
      DocsView: new () => View
      Feature: { MULTISELECT_ENABLED: string }
    }
  }
}
export async function pickFiles(
  key: string,
  project: string,
  access: () => string,
  signal: AbortSignal,
) {
  await loadScript('https://apis.google.com/js/api.js')
  const sdk: Window & Partial<SDK> = window
  const gapi = sdk.gapi
  if (!gapi) throw new DriveError('network')
  await new Promise<void>((resolve, reject) => {
    const fail = () => reject(new DriveError('network'))
    gapi.load('picker', { callback: resolve, onerror: fail, timeout: 15000, ontimeout: fail })
  })
  if (signal.aborted) throw new DriveError('cancelled')
  return new Promise<{ id: string; name: string }[]>((resolve, reject) => {
    const api = sdk.google?.picker
    if (!api) throw new DriveError('network')
    const view = new api.DocsView().setMimeTypes(
      'text/plain,text/markdown,text/x-markdown,image/png,image/jpeg,image/webp,application/octet-stream',
    )
    const picker = new api.PickerBuilder()
      .setAppId(project)
      .setDeveloperKey(key)
      .setOAuthToken(access())
      .addView(view)
      .enableFeature(api.Feature.MULTISELECT_ENABLED)
      .setCallback((reply) => {
        if (reply.action === 'picked' || reply.action === 'cancel') {
          signal.removeEventListener('abort', cancel)
          picker.dispose()
          resolve(reply.action === 'picked' ? (reply.docs ?? []) : [])
        }
      })
      .build()
    function cancel() {
      picker.dispose()
      reject(new DriveError('cancelled'))
    }
    signal.addEventListener('abort', cancel, { once: true })
    picker.setVisible(true)
  })
}
