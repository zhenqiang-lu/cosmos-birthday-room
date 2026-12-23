import { cellar } from './cellar.js'
import { workshop } from './geometry.js'
import { shell } from './shell.js'
import { salon } from './salon.js'
import { kitchen } from './kitchen.js'
import { bedrooms } from './bedrooms.js'
import { bathrooms } from './bath.js'

export function model() {
  const kit = workshop()
  for (const construct of [shell, salon, kitchen, bedrooms, bathrooms, cellar]) {
    construct(kit)
    kit.flush()
  }
  return { batches: kit.batches, emitters: kit.emitters }
}
