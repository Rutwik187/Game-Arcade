import { type SchemaTypeDefinition } from 'sanity'
import post from './post'
import galleryImage from './galleryImage'
import activityImage from './activityImage'
import coupon from './coupon'
import couponSettings from './couponSettings'

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [post, galleryImage, activityImage, coupon, couponSettings],
}
