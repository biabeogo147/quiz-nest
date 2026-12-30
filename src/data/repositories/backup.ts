import type { Scope } from '../db/model'
import { Store, required } from './store'
import { LocalStore } from './sync'
import { createBackup, unpack } from './archive'
export function backupService(store: Store, scope: Scope) {
  const exportFile = () => createBackup(store, scope)
  async function importFile(file: Blob) {
    const { meta, objects } = await unpack(scope, file)
    const local = new LocalStore(store, scope.kind === 'account' ? scope.accountId : '')
    const stage = await local.stage(
      meta.events,
      async (_, id) => new Uint8Array(await required(objects.get(id)).arrayBuffer()),
    )
    return local.apply(stage, {}, new AbortController().signal, true)
  }
  return { exportFile, importFile }
}
