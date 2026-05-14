import { type SchemaTypeDefinition } from 'sanity'
import post from './post'
import galleryImage from './galleryImage'

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [post, galleryImage],
}
