import type { HttpContext } from '@adonisjs/core/http'
import { join, extname } from 'node:path'
import fs from 'node:fs/promises'
import mime from 'mime-types'

export default class StaticController {
  /**
   * Sirve archivos estáticos de cartas e imágenes.
   * Intenta en múltiples ubicaciones y con fallback de extensión .jpg/.png
   */
  async serve({ request, response }: HttpContext) {
    const pathSegments: string[] = request.param('*')
    const requestedPath = pathSegments.join('/')

    // Bases posibles: carpeta nueva `imagenes` y carpeta existente `Cartas`
    const baseDirectories = [
      join(import.meta.dirname, '../../imagenes'),
      join(import.meta.dirname, '../../Cartas'),
    ]

    // Generar candidatos incluyendo fallback de extensión
    const candidates: string[] = []
    for (const base of baseDirectories) {
      const absolutePath = join(base, requestedPath)
      candidates.push(absolutePath)

      const currentExt = extname(absolutePath).toLowerCase()
      if (currentExt === '.jpg') {
        candidates.push(absolutePath.replace(/\.jpg$/i, '.png'))
      } else if (currentExt === '.png') {
        candidates.push(absolutePath.replace(/\.png$/i, '.jpg'))
      } else if (!currentExt) {
        // Si no trae extensión, probar ambas
        candidates.push(`${absolutePath}.jpg`)
        candidates.push(`${absolutePath}.png`)
      }
    }

    for (const filePath of candidates) {
      try {
        await fs.access(filePath)
        const fileContent = await fs.readFile(filePath)
        const mimeType = mime.lookup(filePath) || 'application/octet-stream'

        response.header('Content-Type', mimeType)
        response.header('Cache-Control', 'public, max-age=2592000')
        response.header('Last-Modified', (await fs.stat(filePath)).mtime.toUTCString())
        return response.send(fileContent)
      } catch {}
    }

    return response.status(404).send({ message: `Archivo no encontrado: ${requestedPath}` })
  }
}