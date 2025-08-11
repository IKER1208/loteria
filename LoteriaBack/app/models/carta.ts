import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import Juego from './juego.js'
import User from './user.js'
import Ficha from './ficha.js'

export default class Carta extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column({ columnName: 'juego_id' })
  declare juegoId: number

  @column({ columnName: 'usuario_id' })
  declare usuarioId: number

  @column({
    columnName: 'mazo_carta_ids',
    prepare: (value: number[] = []) => JSON.stringify(value),
    consume: (value: string | Buffer | null) => {
      if (Array.isArray(value)) return value as unknown as number[]
      if (value === null || value === undefined) return [] as number[]
      const asString = typeof value === 'string' ? value : (Buffer.isBuffer(value) ? value.toString('utf8') : JSON.stringify(value))
      if (!asString || asString.trim() === '') return [] as number[]
      try {
        return JSON.parse(asString) as number[]
      } catch {
        return [] as number[]
      }
    },
  })
  declare mazoCartaIds: number[]

  @column({ columnName: 'esta_revelada' })
  declare estaRevelada: boolean

  @column.dateTime({ autoCreate: true, columnName: 'creado_en' })
  declare creadoEn: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true, columnName: 'actualizado_en' })
  declare actualizadoEn: DateTime

  @belongsTo(() => Juego, {
    foreignKey: 'juegoId',
  })
  declare juego: BelongsTo<typeof Juego>

  @belongsTo(() => User, {
    foreignKey: 'usuarioId',
  })
  declare usuario: BelongsTo<typeof User>

  @hasMany(() => Ficha, {
    foreignKey: 'cartaId',
  })
  declare fichas: HasMany<typeof Ficha>
}
