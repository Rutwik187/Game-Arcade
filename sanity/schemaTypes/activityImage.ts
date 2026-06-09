import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'activityImage',
  title: 'Activity Image',
  type: 'document',
  fields: [
    defineField({
      name: 'activitySlug',
      title: 'Activity Slug',
      type: 'string',
      description: 'The URL slug for this activity (must match the activity slug in the database).',
      options: {
        list: [
          { title: 'Go-Karting', value: 'go-karting' },
          { title: 'Bowling', value: 'bowling' },
          { title: 'Paintball', value: 'paintball' },
          { title: 'Arcade / FEC', value: 'arcade' },
          { title: 'Carnival', value: 'carnival' },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'activityName',
      title: 'Activity Name',
      type: 'string',
      description: 'Display name shown in Studio for easy identification.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'primaryImage',
      title: 'Primary Image',
      type: 'image',
      description: 'The main image shown on cards, hero section, and as the activity header.',
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'gallery',
      title: 'Gallery Images',
      type: 'array',
      description: 'Additional images displayed in the gallery and activity detail pages.',
      of: [
        {
          type: 'image',
          options: { hotspot: true },
          fields: [
            defineField({
              name: 'caption',
              title: 'Caption',
              type: 'string',
            }),
          ],
        },
      ],
    }),
  ],
  preview: {
    select: {
      title: 'activityName',
      subtitle: 'activitySlug',
      media: 'primaryImage',
    },
  },
})
