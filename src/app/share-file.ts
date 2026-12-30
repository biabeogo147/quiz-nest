import { Directory, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'

// Use a fresh directory for each export. The recipient may still be reading a prior file.
export async function shareFile(name: string, file: Blob) {
  if (!name || name === '.' || name === '..' || /[\\/]/.test(name))
    throw new Error('Tên tệp không hợp lệ.')
  const directory = Directory.Cache
  const path = 'quiz-exports/' + crypto.randomUUID() + '/' + name
  const chunk = 192 * 1024
  for (let offset = 0; offset < file.size; offset += chunk) {
    const bytes = new Uint8Array(await file.slice(offset, offset + chunk).arrayBuffer())
    let binary = ''
    for (let i = 0; i < bytes.length; i += 8192)
      binary += String.fromCharCode(...bytes.subarray(i, i + 8192))
    const options = { directory, path, data: btoa(binary) }
    if (offset === 0) await Filesystem.writeFile({ ...options, recursive: true })
    else await Filesystem.appendFile(options)
  }
  const { uri } = await Filesystem.getUri({ directory, path })
  await Share.share({ files: [uri], title: name })
}
