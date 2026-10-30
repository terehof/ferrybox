import { blockTypes } from './blocks'
import { documentTypes } from './documents'
import { objectTypes } from './objects'

export { SINGLETON_TYPES } from './documents'

export const schemaTypes = [...objectTypes, ...blockTypes, ...documentTypes]
