import { deviceSchema, studySchema, type EventRow, type Device, type Study } from '../db/model'
import { Store, required } from './store'

export class SettingsRepository {
  constructor(private readonly store: Store) {}
  async device() {
    return required(await this.store.db.deviceSettings.get(this.store.deviceId))
  }
  async updateDevice(patch: Partial<Omit<Device, 'deviceId' | 'schemaVersion'>>) {
    const changes = deviceSchema.partial().parse(patch)
    return this.store.write(async () => {
      if (changes.lastOpenSessionId)
        required(await this.store.db.sessions.get(changes.lastOpenSessionId))
      const device = await this.device()
      deviceSchema.parse({
        theme: device.theme,
        fontScale: device.fontScale,
        syncEnabled: device.syncEnabled,
        ...changes,
      })
      await this.store.db.deviceSettings.put({ ...device, ...changes })
    })
  }
  async study(): Promise<Study> {
    const row = await this.store.db.userSettings.get('study')
    return row
      ? {
          mode: row.mode,
          shuffleOptions: row.shuffleOptions,
          shuffleQuestions: row.shuffleQuestions,
        }
      : { mode: 'practice', shuffleOptions: false, shuffleQuestions: false }
  }
  async apply(event: EventRow) {
    const settings = studySchema.parse({ ...(await this.study()), ...event.payload })
    await this.store.db.userSettings.put({
      schemaVersion: 1,
      id: 'study',
      ...settings,
      headEventIds: [event.eventId],
    })
  }
  patch(input: Partial<Study>) {
    const payload = studySchema.partial().parse(input)
    return this.store.write(async () => {
      const event = await this.store.append({
        entityKind: 'settings',
        entityId: ['study'],
        op: 'patch',
        payload,
      })
      await this.apply(event)
    })
  }
}
