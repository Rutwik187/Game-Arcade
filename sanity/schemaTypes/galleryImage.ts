import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'galleryImage',
  title: 'Gallery Image',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
    }),
    defineField({
      name: 'image',
      title: 'Image',
      type: 'image',
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      options: {
        list: [
          { title: 'Arcade', value: 'arcade' },
          { title: 'Bowling', value: 'bowling' },
          { title: 'Carnival', value: 'carnival' },
          { title: 'Go-Karting', value: 'go-karting' },
          { title: 'Paintball', value: 'paintball' },
        ],
      },
    }),
  ],
})
